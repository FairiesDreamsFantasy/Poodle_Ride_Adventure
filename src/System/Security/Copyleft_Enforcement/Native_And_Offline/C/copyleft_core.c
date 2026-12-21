/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * copyleft_core.c — Standalone C99 GNU GPL v3 Copyleft & Physical-Media Forensics Engine
 */

#include "copyleft_core.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char ascii_lower(char c) {
  if (c >= 'A' && c <= 'Z') return (char)(c + ('a' - 'A'));
  return c;
}

uint32_t fdf_fnv1a_32(const char *data, size_t len) {
  uint32_t hash = 0x811c9dc5u;
  size_t i;
  if (!data) return hash;
  for (i = 0; i < len; ++i) {
    hash ^= (uint8_t)data[i];
    hash *= 0x01000193u;
  }
  return hash;
}

int fdf_contains_icase(const char *haystack, const char *needle) {
  size_t nlen, hlen, i, j;
  if (!haystack || !needle) return 0;
  nlen = strlen(needle);
  if (nlen == 0) return 1;
  hlen = strlen(haystack);
  if (hlen < nlen) return 0;
  for (i = 0; i <= hlen - nlen; ++i) {
    int match = 1;
    for (j = 0; j < nlen; ++j) {
      if (ascii_lower(haystack[i + j]) != ascii_lower(needle[j])) {
        match = 0;
        break;
      }
    }
    if (match) return 1;
  }
  return 0;
}

int fdf_is_writable_disc_form(FdfDiscMediaForm form) {
  switch (form) {
    case FDF_DISC_CD_R:
    case FDF_DISC_CD_RW:
    case FDF_DISC_DVD_R:
    case FDF_DISC_DVD_PLUS_R:
    case FDF_DISC_DVD_RW:
    case FDF_DISC_DVD_PLUS_RW:
    case FDF_DISC_DVD_RAM:
    case FDF_DISC_BD_R:
    case FDF_DISC_BD_RE:
    case FDF_DISC_M_DISC:
      return 1;
    default:
      return 0;
  }
}

int fdf_verify_spdx_header(const char *header_text) {
  const char *allowed[] = {"GPL-3.0-or-later", "GPL-3.0+"};
  const char *forbidden[] = {"Apache-2.0", "MIT", "BSD-", "ISC", "Unlicense", "GPL-3.0-only"};
  const char *cursor;
  int lines = 0;
  if (!header_text) return 0;
  cursor = header_text;
  while (*cursor && lines < 24) {
    const char *eol = strchr(cursor, '\n');
    size_t line_len = eol ? (size_t)(eol - cursor) : strlen(cursor);
    char line_buf[512];
    size_t copy_len = line_len < sizeof(line_buf) - 1 ? line_len : sizeof(line_buf) - 1;
    memcpy(line_buf, cursor, copy_len);
    line_buf[copy_len] = '\0';
    if (fdf_contains_icase(line_buf, "SPDX-License-Identifier:")) {
      size_t k;
      for (k = 0; k < sizeof(forbidden) / sizeof(forbidden[0]); ++k) {
        if (fdf_contains_icase(line_buf, forbidden[k])) {
          return 0;
        }
      }
      for (k = 0; k < sizeof(allowed) / sizeof(allowed[0]); ++k) {
        if (fdf_contains_icase(line_buf, allowed[k])) {
          return 1;
        }
      }
    }
    if (!eol) break;
    cursor = eol + 1;
    lines++;
  }
  return 0;
}

typedef struct {
  const char *id;
} VecToken;

static int cmp_str_ptr(const void *a, const void *b) {
  const char *sa = *(const char *const *)a;
  const char *sb = *(const char *const *)b;
  return strcmp(sa, sb);
}

static void append_unique(const char **arr, size_t *count, size_t max_items, const char *item) {
  size_t i;
  for (i = 0; i < *count; ++i) {
    if (strcmp(arr[i], item) == 0) return;
  }
  if (*count < max_items) {
    arr[(*count)++] = item;
  }
}

static int has_driver_or_autorun(const FdfPhysicalMediaInput *in, const char *needle) {
  size_t i;
  if (in->autorun_target && fdf_contains_icase(in->autorun_target, needle)) return 1;
  for (i = 0; i < in->driver_count; ++i) {
    if (in->driver_names && in->driver_names[i] &&
        fdf_contains_icase(in->driver_names[i], needle)) {
      return 1;
    }
  }
  return 0;
}

static int has_sector_flag(const FdfPhysicalMediaInput *in, const char *flag) {
  size_t i;
  for (i = 0; i < in->sector_flag_count; ++i) {
    if (in->sector_flags && in->sector_flags[i] &&
        fdf_contains_icase(in->sector_flags[i], flag)) {
      return 1;
    }
  }
  return 0;
}

FdfCopyleftVerdict fdf_evaluate_copyleft(const FdfPhysicalMediaInput *input) {
  FdfCopyleftVerdict out;
  const char *vector_names[16];
  size_t vector_count = 0;
  const char *mech_codes[24];
  size_t mech_count = 0;
  const char *primary_subtype = NULL;
  char canonical[1024];
  size_t pos = 0;
  size_t i;
  uint32_t digest;
  int is_optical_fs;

  memset(&out, 0, sizeof(out));

  if (!input) {
    out.is_compliant = 1;
    out.platform = FDF_PLATFORM_LEGITIMATE_DIGITAL_COPY;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "NONE");
    snprintf(out.subtype_code, sizeof(out.subtype_code), "CLEAN");
    snprintf(out.fingerprint_id, sizeof(out.fingerprint_id), "NONE");
    snprintf(out.watermark_tag, sizeof(out.watermark_tag), "DRM-FREE");
    snprintf(out.summary, sizeof(out.summary), "Clean DRM-Free Environment");
    return out;
  }

  out.is_writable_disc_exempt =
      fdf_is_writable_disc_form(input->disc_media_form) ||
      input->distribution_source == FDF_DIST_WRITABLE_OPTICAL_DISC ||
      input->distribution_source == FDF_DIST_DRM_FREE_DISC_BACKUP;

  out.is_oem_homebrew_disc_exempt =
      input->distribution_source == FDF_DIST_OEM_HOMEBREW_DISC ||
      input->disc_media_form == FDF_DISC_OEM_OPEN_SOURCE ||
      (input->protection_skipped && input->oem_disc_manufacturer &&
       input->oem_disc_manufacturer[0] != '\0');

  /* Stage 1: Authorized Homebrew Devices & Modded Consoles always permitted */
  if (input->is_authorized_homebrew) {
    out.is_compliant = 1;
    out.platform = FDF_PLATFORM_HOMEBREW_DEVICE;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "NONE");
    snprintf(out.subtype_code, sizeof(out.subtype_code), "HOMEBREW");
    snprintf(out.fingerprint_id, sizeof(out.fingerprint_id), "NONE");
    snprintf(out.watermark_tag, sizeof(out.watermark_tag), "DRM-FREE");
    snprintf(out.summary, sizeof(out.summary), "Authorized Homebrew / Modded Console Permitted");
    return out;
  }

  /* Inspect Rootkit & Stealth Software DRM Shims (Sony $sys$ XCP, MediaMax, Kernel DRM) */
  if (has_driver_or_autorun(input, "$sys$") || has_driver_or_autorun(input, "aries.sys") ||
      has_driver_or_autorun(input, "xcp")) {
    out.active_vector_mask |= FDF_VEC_SOFTWARE_ROOTKIT_SHIM;
    append_unique(vector_names, &vector_count, 16, "SOFTWARE_ROOTKIT_DRM_SHIM");
    append_unique(mech_codes, &mech_count, 24, "XCP");
    if (!primary_subtype) primary_subtype = "XCP";
  }
  if (has_driver_or_autorun(input, "mediamax") || has_driver_or_autorun(input, "sbcself")) {
    out.active_vector_mask |= FDF_VEC_SOFTWARE_ROOTKIT_SHIM;
    append_unique(vector_names, &vector_count, 16, "SOFTWARE_ROOTKIT_DRM_SHIM");
    append_unique(mech_codes, &mech_count, 24, "MEDIAMAX");
    if (!primary_subtype) primary_subtype = "MEDIAMAX";
  }
  if (has_driver_or_autorun(input, "rootkit") || has_driver_or_autorun(input, "hidesys")) {
    out.active_vector_mask |= FDF_VEC_SOFTWARE_ROOTKIT_SHIM;
    append_unique(vector_names, &vector_count, 16, "SOFTWARE_ROOTKIT_DRM_SHIM");
    append_unique(mech_codes, &mech_count, 24, "ROOTKIT");
    if (!primary_subtype) primary_subtype = "ROOTKIT";
  }

  /* Optical Disc Software & Physical Topology Traps (skipped if no active DRM traps exist) */
  is_optical_fs = (input->medium_type == FDF_MEDIUM_OPTICAL_DISC) ||
                  (input->filesystem >= FDF_FS_ISO9660 && input->filesystem <= FDF_FS_JOLIET);

  {
    int securom = has_driver_or_autorun(input, "securom") || has_driver_or_autorun(input, "ua80.sys");
    int safedisc = has_driver_or_autorun(input, "safedisc") || has_driver_or_autorun(input, "secdrv");
    int starforce = has_driver_or_autorun(input, "starforce") || has_driver_or_autorun(input, "sfdrv") ||
                    has_driver_or_autorun(input, "sfsync");
    int tages = has_driver_or_autorun(input, "tages") || has_driver_or_autorun(input, "atksgt");
    /* Notice: benign writable ATIP descriptor ("ATIP_WRITABLE_MEDIA_INFO") never matches exact "ATIP_CHECK" */
    int atip_reject = has_sector_flag(input, "ATIP_CHECK");
    int subch_lock = has_sector_flag(input, "SUBCHANNEL_Q_LOCK");
    int dpm_trap = has_sector_flag(input, "BAD_SECTOR_TRAP") || has_sector_flag(input, "DPM_TIMING_CHECK");
    int css_lock = has_sector_flag(input, "CSS_SCRAMBLE");
    int aacs_lock = has_sector_flag(input, "AACS_BUS_ENCRYPTION");
    int sector_traps = atip_reject || subch_lock || dpm_trap || css_lock || aacs_lock;

    if (securom || safedisc || starforce || tages ||
        (is_optical_fs && (sector_traps || (out.active_vector_mask & FDF_VEC_SOFTWARE_ROOTKIT_SHIM)))) {
      out.active_vector_mask |= FDF_VEC_OPTICAL_DISC_DRM;
      append_unique(vector_names, &vector_count, 16, "OPTICAL_DISC_SOFTWARE_DRM");
      if (securom) { append_unique(mech_codes, &mech_count, 24, "SECUROM"); if (!primary_subtype) primary_subtype = "SECUROM"; }
      if (safedisc) { append_unique(mech_codes, &mech_count, 24, "SAFEDISC"); if (!primary_subtype) primary_subtype = "SAFEDISC"; }
      if (starforce) { append_unique(mech_codes, &mech_count, 24, "STARFORCE"); if (!primary_subtype) primary_subtype = "STARFORCE"; }
      if (tages) { append_unique(mech_codes, &mech_count, 24, "TAGES"); if (!primary_subtype) primary_subtype = "TAGES"; }
      if (atip_reject) { append_unique(mech_codes, &mech_count, 24, "ATIP"); if (!primary_subtype) primary_subtype = "ATIP"; }
      if (subch_lock) { append_unique(mech_codes, &mech_count, 24, "SUBCH"); if (!primary_subtype) primary_subtype = "SUBCH"; }
      if (dpm_trap) { append_unique(mech_codes, &mech_count, 24, "DPMTRAP"); if (!primary_subtype) primary_subtype = "DPMTRAP"; }
      if (css_lock) { append_unique(mech_codes, &mech_count, 24, "CSS"); if (!primary_subtype) primary_subtype = "CSS"; }
      if (aacs_lock) { append_unique(mech_codes, &mech_count, 24, "AACS"); if (!primary_subtype) primary_subtype = "AACS"; }
    }
  }

  /* Switch Physical DRM Cartridge */
  if (input->medium_type == FDF_MEDIUM_CARTRIDGE &&
      (has_sector_flag(input, "CART_LOTCHECK_SIG") || has_sector_flag(input, "NX_XCI_CERT"))) {
    out.active_vector_mask |= FDF_VEC_SWITCH_CARTRIDGE_DRM;
    append_unique(vector_names, &vector_count, 16, "SWITCH_CARTRIDGE_DRM_LOCK");
    if (has_sector_flag(input, "CART_LOTCHECK_SIG")) {
      append_unique(mech_codes, &mech_count, 24, "LOTCHECK");
      if (!primary_subtype) primary_subtype = "LOTCHECK";
    }
    if (has_sector_flag(input, "NX_XCI_CERT")) {
      append_unique(mech_codes, &mech_count, 24, "NXROM");
      if (!primary_subtype) primary_subtype = "NXROM";
    }
  }

  /* VHS Analog Signal DRM */
  if (input->medium_type == FDF_MEDIUM_VHS_TAPE &&
      (has_sector_flag(input, "MACROVISION_AGC") || has_sector_flag(input, "CGMS_A"))) {
    out.active_vector_mask |= FDF_VEC_VHS_ANALOG_DRM;
    append_unique(vector_names, &vector_count, 16, "VHS_ANALOG_SIGNAL_DRM");
    if (has_sector_flag(input, "MACROVISION_AGC")) {
      append_unique(mech_codes, &mech_count, 24, "MACROVISION");
      if (!primary_subtype) primary_subtype = "MACROVISION";
    } else {
      append_unique(mech_codes, &mech_count, 24, "CGMSA");
      if (!primary_subtype) primary_subtype = "CGMSA";
    }
  }

  /* Audio Cassette FSK Tone DRM */
  if (input->medium_type == FDF_MEDIUM_AUDIO_CASSETTE && has_sector_flag(input, "FSK_SCRAMBLE")) {
    out.active_vector_mask |= FDF_VEC_CASSETTE_TONE_DRM;
    append_unique(vector_names, &vector_count, 16, "CASSETTE_TONE_SCRAMBLER_DRM");
    append_unique(mech_codes, &mech_count, 24, "FSK");
    if (!primary_subtype) primary_subtype = "FSK";
  }

  /* Digital Commercial DRM Wrappers */
  {
    int denuvo = has_driver_or_autorun(input, "denuvo");
    int irdeto = has_driver_or_autorun(input, "irdeto");
    int store_drm = (input->distribution_source == FDF_DIST_COMMERCIAL_STORE_DRM);
    if (denuvo || irdeto || store_drm) {
      out.active_vector_mask |= FDF_VEC_DIGITAL_WRAPPER_DRM;
      append_unique(vector_names, &vector_count, 16, "DIGITAL_WRAPPER_DRM_LOCK");
      if (denuvo) { append_unique(mech_codes, &mech_count, 24, "DENUVO"); if (!primary_subtype) primary_subtype = "DENUVO"; }
      if (irdeto) { append_unique(mech_codes, &mech_count, 24, "IRDETO"); if (!primary_subtype) primary_subtype = "IRDETO"; }
      if (store_drm) { append_unique(mech_codes, &mech_count, 24, "DIGILOCK"); if (!primary_subtype) primary_subtype = "DIGILOCK"; }
    }
  }

  /* Clean Permit Path: OEM Homebrew Disc, Writable Optical Disc, Open OS, or Legitimate Digital Copy */
  if (vector_count == 0) {
    out.is_compliant = 1;
    out.platform = (input->medium_type == FDF_MEDIUM_OPTICAL_DISC ||
                    input->medium_type == FDF_MEDIUM_DIGITAL_PACKAGE ||
                    out.is_writable_disc_exempt ||
                    out.is_oem_homebrew_disc_exempt)
                       ? FDF_PLATFORM_LEGITIMATE_DIGITAL_COPY
                       : FDF_PLATFORM_PC_OPEN_BROWSER;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "NONE");
    snprintf(out.subtype_code, sizeof(out.subtype_code), "CLEAN");
    snprintf(out.fingerprint_id, sizeof(out.fingerprint_id), "NONE");
    snprintf(out.watermark_tag, sizeof(out.watermark_tag), "DRM-FREE");
    if (out.is_oem_homebrew_disc_exempt) {
      snprintf(out.summary, sizeof(out.summary), "Permitted OEM Homebrew Open-Source Disc (Protection Skipped)");
    } else if (out.is_writable_disc_exempt) {
      snprintf(out.summary, sizeof(out.summary), "Permitted User-Writable Optical Disc (DRM-Free)");
    } else {
      snprintf(out.summary, sizeof(out.summary), "Clean DRM-Free Distribution Permitted");
    }
    return out;
  }

  /* Violation Path: Compute Canonical Sorted FNV-1a Unique Fingerprint */
  out.is_compliant = 0;
  out.software_drm_blocked =
      (out.active_vector_mask &
       (FDF_VEC_SOFTWARE_ROOTKIT_SHIM | FDF_VEC_OPTICAL_DISC_DRM |
        FDF_VEC_DIGITAL_WRAPPER_DRM | FDF_VEC_EME_FORCED_KEY)) != 0;

  if (out.active_vector_mask & FDF_VEC_SWITCH_CARTRIDGE_DRM) {
    out.platform = FDF_PLATFORM_NINTENDO_SWITCH_DRM_CARTRIDGE;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "CART-NX");
    pos = (size_t)snprintf(canonical, sizeof(canonical), "SWITCH_CARTRIDGE::");
  } else if (out.active_vector_mask & FDF_VEC_OPTICAL_DISC_DRM) {
    out.platform = FDF_PLATFORM_PHYSICAL_OPTICAL_DISC_DRM;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "DISC");
    pos = (size_t)snprintf(canonical, sizeof(canonical), "OPTICAL_DISC::");
  } else if (out.active_vector_mask & FDF_VEC_VHS_ANALOG_DRM) {
    out.platform = FDF_PLATFORM_VHS_TAPE_DRM;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "VHS");
    pos = (size_t)snprintf(canonical, sizeof(canonical), "VHS_TAPE::");
  } else if (out.active_vector_mask & FDF_VEC_CASSETTE_TONE_DRM) {
    out.platform = FDF_PLATFORM_AUDIO_CASSETTE_DRM;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "TAPE");
    pos = (size_t)snprintf(canonical, sizeof(canonical), "AUDIO_CASSETTE::");
  } else if (out.active_vector_mask & FDF_VEC_DIGITAL_WRAPPER_DRM) {
    out.platform = FDF_PLATFORM_DIGITAL_DOWNLOAD_DRM;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "DIGI");
    pos = (size_t)snprintf(canonical, sizeof(canonical), "DIGITAL_BINARY_WRAPPER::");
  } else {
    out.platform = FDF_PLATFORM_DRM_ENABLING_MEDIA_FINGERPRINT;
    snprintf(out.media_class_code, sizeof(out.media_class_code), "CDM");
    pos = (size_t)snprintf(canonical, sizeof(canonical), "ACTIVE_DRM_MEDIA::");
  }

  qsort(vector_names, vector_count, sizeof(vector_names[0]), cmp_str_ptr);
  qsort(mech_codes, mech_count, sizeof(mech_codes[0]), cmp_str_ptr);

  for (i = 0; i < vector_count && pos < sizeof(canonical) - 2; ++i) {
    pos += (size_t)snprintf(canonical + pos, sizeof(canonical) - pos, "%s%s",
                            i == 0 ? "" : "|", vector_names[i]);
  }
  pos += (size_t)snprintf(canonical + pos, sizeof(canonical) - pos, "::");
  for (i = 0; i < mech_count && pos < sizeof(canonical) - 2; ++i) {
    pos += (size_t)snprintf(canonical + pos, sizeof(canonical) - pos, "%s%s",
                            i == 0 ? "" : "+", mech_codes[i]);
  }

  digest = fdf_fnv1a_32(canonical, pos);
  snprintf(out.subtype_code, sizeof(out.subtype_code), "%s", primary_subtype ? primary_subtype : "DRM");
  snprintf(out.fingerprint_id, sizeof(out.fingerprint_id), "DRM-%s-%s-%08X",
           out.media_class_code, out.subtype_code, digest);
  snprintf(out.watermark_tag, sizeof(out.watermark_tag), "WM:%s", out.fingerprint_id);
  snprintf(out.summary, sizeof(out.summary), "Blocked Unauthorized DRM [%s] (%s)",
           out.fingerprint_id, out.subtype_code);

  return out;
}
