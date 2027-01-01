/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Native ANSI C11 EverDrive Binary Cartridge Core
 * Version 0.9.9.9.2
 *
 * Builds and cryptographically/mathematically verifies the binary cartridge
 * image `PRA_CART.BIN` for EverDrive SD/flash-cartridge offline archives.
 *
 * Binary Cartridge Layout (`PRA_CART.BIN`):
 *   [0x00..0x3F]  64-byte Dual-Endian Cartridge Header
 *                 - Magic: "PRA!CART" (8 bytes)
 *                 - Format Version: u32 BE + u32 LE (8 bytes)
 *                 - ASCII Release Version: "0.9.9.9.2" zero-padded (16 bytes)
 *                 - Sky Ramp Width Q16.16 (u32 LE, 19.5 ft = 0x00138000)
 *                 - Gallop Std A (u16 LE = 400ms) + Gallop Std AA (u16 LE = 300ms)
 *                 - Feature Flags (u32 LE):
 *                     bit 0: HUD strictly above canvas (v0.9.9.7)
 *                     bit 1: Zero-Fallback character registry
 *                     bit 2: Ad-free EverDrive offline mode
 *                     bit 3: Native fullscreen Linux host bundled
 *                 - Bank Count (u32 LE, 64 KiB banks covering entire image)
 *                 - Combined Payload FNV-1a-64 Digest (u64 LE)
 *                 - Packed Payload IEEE 802.3 CRC-32 (u32 LE)
 *                 - Header IEEE 802.3 CRC-32 over bytes 0x00..0x3B (u32 LE)
 *   [0x40..]      Directory Table: 4 fixed 64-byte Entry Records
 *                 (index.html, Assets/JS/index.js, Assets/CSS/Game_Style.css, LICENSE)
 *   [payload]     Raw concatenated verified file bytes (4-byte aligned)
 *   [footer]      16-byte Integrity Footer: "PRA!END!" + total_bytes (u32 LE) + whole_image_crc32 (u32 LE)
 */

#include "pra_compute_core.h"

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define PRA_CART_HEADER_SIZE 64U
#define PRA_CART_ENTRY_SIZE 64U
#define PRA_CART_FOOTER_SIZE 16U
#define PRA_CART_BANK_BYTES 65536U
#define PRA_CART_FORMAT_VERSION 1U
#define PRA_CART_CORE_FILE_COUNT 4U

#define PRA_CART_FLAG_HUD_ABOVE_CANVAS (1U << 0)
#define PRA_CART_FLAG_ZERO_FALLBACK    (1U << 1)
#define PRA_CART_FLAG_AD_FREE_OFFLINE  (1U << 2)
#define PRA_CART_FLAG_NATIVE_FULLSCREEN (1U << 3)

static const uint8_t PRA_CART_MAGIC[8] = { 'P', 'R', 'A', '!', 'C', 'A', 'R', 'T' };
static const uint8_t PRA_CART_FOOTER_MAGIC[8] = { 'P', 'R', 'A', '!', 'E', 'N', 'D', '!' };

static const char *const PRA_CORE_FILES[PRA_CART_CORE_FILE_COUNT] = {
    "index.html",
    "Assets/JS/index.js",
    "Assets/CSS/Game_Style.css",
    "LICENSE"
};

static void write_u16_le(uint8_t *dst, uint16_t v) {
  dst[0] = (uint8_t)(v & 0xFFU);
  dst[1] = (uint8_t)((v >> 8) & 0xFFU);
}

static void write_u32_le(uint8_t *dst, uint32_t v) {
  dst[0] = (uint8_t)(v & 0xFFU);
  dst[1] = (uint8_t)((v >> 8) & 0xFFU);
  dst[2] = (uint8_t)((v >> 16) & 0xFFU);
  dst[3] = (uint8_t)((v >> 24) & 0xFFU);
}

static void write_u32_be(uint8_t *dst, uint32_t v) {
  dst[0] = (uint8_t)((v >> 24) & 0xFFU);
  dst[1] = (uint8_t)((v >> 16) & 0xFFU);
  dst[2] = (uint8_t)((v >> 8) & 0xFFU);
  dst[3] = (uint8_t)(v & 0xFFU);
}

static void write_u64_le(uint8_t *dst, uint64_t v) {
  write_u32_le(dst, (uint32_t)(v & 0xFFFFFFFFULL));
  write_u32_le(dst + 4, (uint32_t)((v >> 32) & 0xFFFFFFFFULL));
}

static uint16_t read_u16_le(const uint8_t *src) {
  return (uint16_t)((uint16_t)src[0] | ((uint16_t)src[1] << 8));
}

static uint32_t read_u32_le(const uint8_t *src) {
  return ((uint32_t)src[0]) |
         ((uint32_t)src[1] << 8) |
         ((uint32_t)src[2] << 16) |
         ((uint32_t)src[3] << 24);
}

static uint32_t read_u32_be(const uint8_t *src) {
  return ((uint32_t)src[0] << 24) |
         ((uint32_t)src[1] << 16) |
         ((uint32_t)src[2] << 8) |
         ((uint32_t)src[3]);
}

static uint64_t read_u64_le(const uint8_t *src) {
  return (uint64_t)read_u32_le(src) | ((uint64_t)read_u32_le(src + 4) << 32);
}

typedef struct {
  uint8_t *bytes;
  uint32_t length;
  uint32_t crc32;
  uint64_t fnv1a64;
  uint32_t offset;
} packed_file_t;

static int read_entire_file(const char *path, uint8_t **out_buf, uint32_t *out_len) {
  FILE *fp = fopen(path, "rb");
  if (!fp) return 0;
  if (fseek(fp, 0, SEEK_END) != 0) {
    fclose(fp);
    return 0;
  }
  long sz = ftell(fp);
  if (sz < 0 || (unsigned long)sz > 64UL * 1024UL * 1024UL) {
    fclose(fp);
    return 0;
  }
  if (fseek(fp, 0, SEEK_SET) != 0) {
    fclose(fp);
    return 0;
  }
  uint8_t *buf = (uint8_t *)malloc((size_t)(sz > 0 ? sz : 1));
  if (!buf) {
    fclose(fp);
    return 0;
  }
  if (sz > 0 && fread(buf, 1, (size_t)sz, fp) != (size_t)sz) {
    free(buf);
    fclose(fp);
    return 0;
  }
  fclose(fp);
  *out_buf = buf;
  *out_len = (uint32_t)sz;
  return 1;
}

static int run_everdrive_selftest(void) {
  pra_selftest_report_t core_rep;
  if (!pra_run_compute_selftest(&core_rep)) {
    fprintf(stderr, "[PRA EverDrive C11] Compute core selftest FAILED (%d/%d).\n",
            core_rep.tests_passed, core_rep.tests_run);
    return 0;
  }

  /* Verify dual-endian roundtrip & header CRC-32 determinism */
  uint8_t hdr[PRA_CART_HEADER_SIZE];
  memset(hdr, 0, sizeof(hdr));
  memcpy(hdr, PRA_CART_MAGIC, 8);
  write_u32_be(hdr + 8, PRA_CART_FORMAT_VERSION);
  write_u32_le(hdr + 12, PRA_CART_FORMAT_VERSION);
  write_u32_le(hdr + 32, (uint32_t)PRA_SKY_RAMP_WIDTH_FT_Q16);
  write_u16_le(hdr + 36, (uint16_t)PRA_GALLOP_STANDARD_A_MS);
  write_u16_le(hdr + 38, (uint16_t)PRA_GALLOP_STANDARD_AA_MS);
  uint32_t crc = pra_crc32_ieee8023(hdr, 60);
  write_u32_le(hdr + 60, crc);

  if (read_u32_be(hdr + 8) != PRA_CART_FORMAT_VERSION ||
      read_u32_le(hdr + 12) != PRA_CART_FORMAT_VERSION ||
      read_u32_le(hdr + 32) != (uint32_t)PRA_SKY_RAMP_WIDTH_FT_Q16 ||
      read_u16_le(hdr + 36) != PRA_GALLOP_STANDARD_A_MS ||
      read_u16_le(hdr + 38) != PRA_GALLOP_STANDARD_AA_MS ||
      read_u32_le(hdr + 60) != pra_crc32_ieee8023(hdr, 60)) {
    fprintf(stderr, "[PRA EverDrive C11] Cartridge header roundtrip selftest FAILED.\n");
    return 0;
  }

  printf("[PRA EverDrive C11] Selftest PASSED (%d/%d compute + dual-endian cartridge header CRC-32=0x%08x)\n",
         core_rep.tests_passed, core_rep.tests_run, crc);
  return 1;
}

static int build_cartridge(const char *payload_dir, const char *out_cart_path) {
  pra_payload_report_t report;
  if (!pra_verify_offline_payload(payload_dir, &report)) {
    fprintf(stderr, "[PRA EverDrive C11] Payload directory verification failed: %s\n", payload_dir);
    return 0;
  }

  packed_file_t files[PRA_CART_CORE_FILE_COUNT];
  memset(files, 0, sizeof(files));

  uint32_t data_start = PRA_CART_HEADER_SIZE + (PRA_CART_CORE_FILE_COUNT * PRA_CART_ENTRY_SIZE);
  uint32_t cursor = data_start;

  for (uint32_t i = 0; i < PRA_CART_CORE_FILE_COUNT; ++i) {
    char full_path[4096];
    int n = snprintf(full_path, sizeof(full_path), "%s/%s", payload_dir, PRA_CORE_FILES[i]);
    if (n <= 0 || (size_t)n >= sizeof(full_path)) {
      fprintf(stderr, "[PRA EverDrive C11] Path overflow for %s\n", PRA_CORE_FILES[i]);
      goto cleanup_fail;
    }

    if (!read_entire_file(full_path, &files[i].bytes, &files[i].length)) {
      if (i == 3U) {
        /* LICENSE is optional in minimal dev trees; emit empty record safely if absent */
        files[i].bytes = (uint8_t *)calloc(1, 1);
        files[i].length = 0;
      } else {
        fprintf(stderr, "[PRA EverDrive C11] Required payload file missing: %s\n", full_path);
        goto cleanup_fail;
      }
    }

    files[i].crc32 = pra_crc32_ieee8023(files[i].bytes, files[i].length);
    files[i].fnv1a64 = pra_fnv1a64_update(14695981039346656037ULL, files[i].bytes, files[i].length);
    files[i].offset = cursor;
    cursor += files[i].length;
    /* 4-byte alignment padding */
    uint32_t pad = (4U - (cursor & 3U)) & 3U;
    cursor += pad;
  }

  uint32_t total_size = cursor + PRA_CART_FOOTER_SIZE;
  uint32_t bank_count = (total_size + PRA_CART_BANK_BYTES - 1U) / PRA_CART_BANK_BYTES;

  uint8_t *image = (uint8_t *)calloc(1, total_size);
  if (!image) {
    fprintf(stderr, "[PRA EverDrive C11] Memory allocation failed (%u bytes).\n", total_size);
    goto cleanup_fail;
  }

  /* Write directory entries & payload data */
  for (uint32_t i = 0; i < PRA_CART_CORE_FILE_COUNT; ++i) {
    uint8_t *ent = image + PRA_CART_HEADER_SIZE + (i * PRA_CART_ENTRY_SIZE);
    strncpy((char *)ent, PRA_CORE_FILES[i], 39);
    ent[39] = '\0';
    write_u32_le(ent + 40, files[i].offset);
    write_u32_le(ent + 44, files[i].length);
    write_u32_le(ent + 48, files[i].crc32);
    write_u64_le(ent + 52, files[i].fnv1a64);
    write_u32_le(ent + 60, (files[i].length > 0) ? 1U : 0U);

    if (files[i].length > 0) {
      memcpy(image + files[i].offset, files[i].bytes, files[i].length);
    }
  }

  uint32_t payload_crc32 = pra_crc32_ieee8023(image + data_start, cursor - data_start);

  /* Write 64-byte Dual-Endian Cartridge Header */
  memcpy(image + 0, PRA_CART_MAGIC, 8);
  write_u32_be(image + 8, PRA_CART_FORMAT_VERSION);
  write_u32_le(image + 12, PRA_CART_FORMAT_VERSION);
  strncpy((char *)(image + 16), PRA_VERSION_STRING, 15);
  write_u32_le(image + 32, (uint32_t)PRA_SKY_RAMP_WIDTH_FT_Q16);
  write_u16_le(image + 36, (uint16_t)PRA_GALLOP_STANDARD_A_MS);
  write_u16_le(image + 38, (uint16_t)PRA_GALLOP_STANDARD_AA_MS);
  uint32_t flags = PRA_CART_FLAG_HUD_ABOVE_CANVAS |
                   PRA_CART_FLAG_ZERO_FALLBACK |
                   PRA_CART_FLAG_AD_FREE_OFFLINE |
                   PRA_CART_FLAG_NATIVE_FULLSCREEN;
  write_u32_le(image + 40, flags);
  write_u32_le(image + 44, bank_count);
  write_u64_le(image + 48, report.combined_checksum);
  write_u32_le(image + 56, payload_crc32);
  uint32_t header_crc32 = pra_crc32_ieee8023(image, 60);
  write_u32_le(image + 60, header_crc32);

  /* Write 16-byte Integrity Footer */
  uint8_t *footer = image + cursor;
  memcpy(footer, PRA_CART_FOOTER_MAGIC, 8);
  write_u32_le(footer + 8, total_size);
  uint32_t whole_crc32 = pra_crc32_ieee8023(image, total_size - 4U);
  write_u32_le(footer + 12, whole_crc32);

  FILE *out = fopen(out_cart_path, "wb");
  if (!out) {
    fprintf(stderr, "[PRA EverDrive C11] Failed to open output file: %s\n", out_cart_path);
    free(image);
    goto cleanup_fail;
  }
  size_t written = fwrite(image, 1, total_size, out);
  fclose(out);
  free(image);

  for (uint32_t i = 0; i < PRA_CART_CORE_FILE_COUNT; ++i) {
    free(files[i].bytes);
  }

  if (written != total_size) {
    fprintf(stderr, "[PRA EverDrive C11] Short write on %s\n", out_cart_path);
    return 0;
  }

  printf("[PRA EverDrive C11] Built %s | Version=%s | Bytes=%u | 64KiB-Banks=%u | PayloadCRC32=0x%08x | ImageCRC32=0x%08x | FNV1a64=0x%016llx\n",
         out_cart_path,
         PRA_VERSION_STRING,
         total_size,
         bank_count,
         payload_crc32,
         whole_crc32,
         (unsigned long long)report.combined_checksum);
  return 1;

cleanup_fail:
  for (uint32_t i = 0; i < PRA_CART_CORE_FILE_COUNT; ++i) {
    free(files[i].bytes);
  }
  return 0;
}

typedef struct {
  char version[16];
  uint32_t total_size;
  uint32_t bank_count;
  uint32_t flags;
  uint32_t payload_crc32;
  uint32_t header_crc32;
  uint32_t whole_crc32;
  uint64_t combined_fnv1a64;
  uint32_t sky_ramp_q16;
  uint16_t gallop_a_ms;
  uint16_t gallop_aa_ms;
} verified_cart_info_t;

static int verify_cartridge(const char *cart_path, verified_cart_info_t *out_info) {
  uint8_t *image = NULL;
  uint32_t total_size = 0;
  if (!read_entire_file(cart_path, &image, &total_size)) {
    fprintf(stderr, "[PRA EverDrive C11] Unable to read cartridge image: %s\n", cart_path);
    return 0;
  }

  uint32_t min_size = PRA_CART_HEADER_SIZE + (PRA_CART_CORE_FILE_COUNT * PRA_CART_ENTRY_SIZE) + PRA_CART_FOOTER_SIZE;
  if (total_size < min_size) {
    fprintf(stderr, "[PRA EverDrive C11] Image too small (%u bytes).\n", total_size);
    free(image);
    return 0;
  }

  if (memcmp(image, PRA_CART_MAGIC, 8) != 0) {
    fprintf(stderr, "[PRA EverDrive C11] Invalid cartridge magic header.\n");
    free(image);
    return 0;
  }

  uint32_t ver_be = read_u32_be(image + 8);
  uint32_t ver_le = read_u32_le(image + 12);
  if (ver_be != PRA_CART_FORMAT_VERSION || ver_le != PRA_CART_FORMAT_VERSION) {
    fprintf(stderr, "[PRA EverDrive C11] Endian/version mismatch (BE=%u LE=%u).\n", ver_be, ver_le);
    free(image);
    return 0;
  }

  uint32_t stored_hdr_crc = read_u32_le(image + 60);
  uint32_t calc_hdr_crc = pra_crc32_ieee8023(image, 60);
  if (stored_hdr_crc != calc_hdr_crc) {
    fprintf(stderr, "[PRA EverDrive C11] Header CRC-32 mismatch (0x%08x != 0x%08x).\n",
            stored_hdr_crc, calc_hdr_crc);
    free(image);
    return 0;
  }

  const uint8_t *footer = image + (total_size - PRA_CART_FOOTER_SIZE);
  if (memcmp(footer, PRA_CART_FOOTER_MAGIC, 8) != 0) {
    fprintf(stderr, "[PRA EverDrive C11] Invalid footer magic.\n");
    free(image);
    return 0;
  }

  uint32_t footer_len = read_u32_le(footer + 8);
  uint32_t stored_whole_crc = read_u32_le(footer + 12);
  uint32_t calc_whole_crc = pra_crc32_ieee8023(image, total_size - 4U);
  if (footer_len != total_size || stored_whole_crc != calc_whole_crc) {
    fprintf(stderr, "[PRA EverDrive C11] Footer integrity check FAILED.\n");
    free(image);
    return 0;
  }

  uint32_t data_start = PRA_CART_HEADER_SIZE + (PRA_CART_CORE_FILE_COUNT * PRA_CART_ENTRY_SIZE);
  uint32_t data_end = total_size - PRA_CART_FOOTER_SIZE;
  uint32_t stored_payload_crc = read_u32_le(image + 56);
  uint32_t calc_payload_crc = pra_crc32_ieee8023(image + data_start, data_end - data_start);
  if (stored_payload_crc != calc_payload_crc) {
    fprintf(stderr, "[PRA EverDrive C11] Payload section CRC-32 mismatch.\n");
    free(image);
    return 0;
  }

  /* Verify every individual directory entry checksum inside the cartridge */
  for (uint32_t i = 0; i < PRA_CART_CORE_FILE_COUNT; ++i) {
    const uint8_t *ent = image + PRA_CART_HEADER_SIZE + (i * PRA_CART_ENTRY_SIZE);
    uint32_t off = read_u32_le(ent + 40);
    uint32_t len = read_u32_le(ent + 44);
    uint32_t ecrc = read_u32_le(ent + 48);
    uint64_t efnv = read_u64_le(ent + 52);

    if (off < data_start || off > data_end || len > (data_end - off)) {
      fprintf(stderr, "[PRA EverDrive C11] Directory entry %u out of bounds.\n", i);
      free(image);
      return 0;
    }
    uint32_t actual_crc = pra_crc32_ieee8023(image + off, len);
    uint64_t actual_fnv = pra_fnv1a64_update(14695981039346656037ULL, image + off, len);
    if (actual_crc != ecrc || actual_fnv != efnv) {
      fprintf(stderr, "[PRA EverDrive C11] Directory entry %u digest mismatch.\n", i);
      free(image);
      return 0;
    }
  }

  verified_cart_info_t info;
  memset(&info, 0, sizeof(info));
  memcpy(info.version, image + 16, 15);
  info.total_size = total_size;
  info.bank_count = read_u32_le(image + 44);
  info.flags = read_u32_le(image + 40);
  info.payload_crc32 = stored_payload_crc;
  info.header_crc32 = stored_hdr_crc;
  info.whole_crc32 = stored_whole_crc;
  info.combined_fnv1a64 = read_u64_le(image + 48);
  info.sky_ramp_q16 = read_u32_le(image + 32);
  info.gallop_a_ms = read_u16_le(image + 36);
  info.gallop_aa_ms = read_u16_le(image + 38);

  if (out_info) *out_info = info;
  free(image);

  printf("[PRA EverDrive C11] Verified %s OK | Version=%s | Bytes=%u | Banks=%u (64KiB) | SkyRamp=%.1fft | Gallop=%ums/%ums | ImageCRC32=0x%08x\n",
         cart_path,
         info.version,
         info.total_size,
         info.bank_count,
         pra_q16_to_double((int32_t)info.sky_ramp_q16),
         (unsigned)info.gallop_a_ms,
         (unsigned)info.gallop_aa_ms,
         info.whole_crc32);
  return 1;
}

static int write_manifest_json(const char *cart_path, const char *out_json_path) {
  verified_cart_info_t info;
  if (!verify_cartridge(cart_path, &info)) return 0;

  FILE *fp = fopen(out_json_path, "wb");
  if (!fp) {
    fprintf(stderr, "[PRA EverDrive C11] Cannot write manifest: %s\n", out_json_path);
    return 0;
  }

  fprintf(fp,
          "{\n"
          "  \"title\": \"Poodle Ride Adventure\",\n"
          "  \"distribution\": \"EverDrive Offline SD / Cartridge Native Package\",\n"
          "  \"version\": \"%s\",\n"
          "  \"cartridgeImage\": \"PRA_CART.BIN\",\n"
          "  \"cartridgeBytes\": %u,\n"
          "  \"bankSizeBytes\": %u,\n"
          "  \"bankCount\": %u,\n"
          "  \"headerCrc32\": \"0x%08x\",\n"
          "  \"payloadCrc32\": \"0x%08x\",\n"
          "  \"imageCrc32\": \"0x%08x\",\n"
          "  \"combinedFnv1a64\": \"0x%016llx\",\n"
          "  \"skyRampWidthFt\": %.1f,\n"
          "  \"gallopStandardAMs\": %u,\n"
          "  \"gallopStandardAAMs\": %u,\n"
          "  \"hudAboveCanvasV0997\": true,\n"
          "  \"interstitialAds\": false,\n"
          "  \"nativeFullscreenLinuxHost\": \"bin/poodle-ride-adventure\",\n"
          "  \"nativeLinuxLauncher\": \"PLAY_EVERDRIVE_LINUX.sh\",\n"
          "  \"offlineWebEntry\": \"web_offline/index.html\",\n"
          "  \"hotkeys\": {\n"
          "    \"fullscreen\": \"F11\",\n"
          "    \"menu\": \"Alt+Shift+F\",\n"
          "    \"tts\": \"Shift-Z-Z\"\n"
          "  }\n"
          "}\n",
          info.version,
          info.total_size,
          PRA_CART_BANK_BYTES,
          info.bank_count,
          info.header_crc32,
          info.payload_crc32,
          info.whole_crc32,
          (unsigned long long)info.combined_fnv1a64,
          pra_q16_to_double((int32_t)info.sky_ramp_q16),
          (unsigned)info.gallop_a_ms,
          (unsigned)info.gallop_aa_ms);
  fclose(fp);
  printf("[PRA EverDrive C11] Wrote verified manifest: %s\n", out_json_path);
  return 1;
}

int main(int argc, char **argv) {
  if (argc < 2) {
    fprintf(stderr,
            "Usage:\n"
            "  pra-everdrive-tool --selftest\n"
            "  pra-everdrive-tool --build <payload_dir> <out_cart.bin>\n"
            "  pra-everdrive-tool --verify <cart.bin>\n"
            "  pra-everdrive-tool --manifest-json <cart.bin> <out_manifest.json>\n");
    return 1;
  }

  for (int i = 1; i < argc; ++i) {
    if (strcmp(argv[i], "--selftest") == 0) {
      if (!run_everdrive_selftest()) return 2;
    } else if (strcmp(argv[i], "--build") == 0 && i + 2 < argc) {
      const char *payload_dir = argv[++i];
      const char *out_cart = argv[++i];
      if (!build_cartridge(payload_dir, out_cart)) return 3;
    } else if (strcmp(argv[i], "--verify") == 0 && i + 1 < argc) {
      const char *cart_path = argv[++i];
      if (!verify_cartridge(cart_path, NULL)) return 4;
    } else if (strcmp(argv[i], "--manifest-json") == 0 && i + 2 < argc) {
      const char *cart_path = argv[++i];
      const char *out_json = argv[++i];
      if (!write_manifest_json(cart_path, out_json)) return 5;
    } else {
      fprintf(stderr, "[PRA EverDrive C11] Unknown or incomplete argument: %s\n", argv[i]);
      return 1;
    }
  }
  return 0;
}
