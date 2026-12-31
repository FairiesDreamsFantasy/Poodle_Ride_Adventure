/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure - Native C11 Compute & Payload Integrity Core
 */
#include "pra_compute_core.h"

#include <stdio.h>
#include <string.h>

static const uint64_t PRA_FNV_OFFSET_BASIS = 14695981039346656037ULL;
static const uint64_t PRA_FNV_PRIME = 1099511628211ULL;

uint64_t pra_fnv1a64_update(uint64_t hash, const uint8_t *data, size_t len) {
  for (size_t i = 0; i < len; ++i) {
    hash ^= (uint64_t)data[i];
    hash *= PRA_FNV_PRIME;
  }
  return hash;
}

pra_file_digest_t pra_hash_file_fnv1a64(const char *filepath) {
  pra_file_digest_t result;
  result.fnv1a_64 = PRA_FNV_OFFSET_BASIS;
  result.byte_length = 0;
  result.ok = 0;

  if (!filepath) return result;
  FILE *fp = fopen(filepath, "rb");
  if (!fp) return result;

  uint8_t buffer[16384];
  size_t nread = 0;
  while ((nread = fread(buffer, 1, sizeof(buffer), fp)) > 0) {
    result.fnv1a_64 = pra_fnv1a64_update(result.fnv1a_64, buffer, nread);
    result.byte_length += (uint64_t)nread;
  }

  if (ferror(fp)) {
    fclose(fp);
    return result;
  }

  fclose(fp);
  result.ok = (result.byte_length > 0) ? 1 : 0;
  return result;
}

static int32_t join_and_hash(const char *dir, const char *rel, pra_file_digest_t *out) {
  char full[4096];
  int written = snprintf(full, sizeof(full), "%s/%s", dir, rel);
  if (written <= 0 || (size_t)written >= sizeof(full)) {
    out->ok = 0;
    return 0;
  }
  *out = pra_hash_file_fnv1a64(full);
  return out->ok;
}

int32_t pra_verify_offline_payload(const char *payload_dir, pra_payload_report_t *out_report) {
  if (!payload_dir || !out_report) return 0;
  memset(out_report, 0, sizeof(*out_report));

  pra_file_digest_t d_html, d_js, d_css, d_lic;
  out_report->has_index_html = join_and_hash(payload_dir, "index.html", &d_html);
  out_report->has_entry_js = join_and_hash(payload_dir, "Assets/JS/index.js", &d_js);
  out_report->has_style_css = join_and_hash(payload_dir, "Assets/CSS/Game_Style.css", &d_css);
  out_report->has_license = join_and_hash(payload_dir, "LICENSE", &d_lic);

  uint64_t combined = PRA_FNV_OFFSET_BASIS;
  uint64_t parts[4] = { d_html.fnv1a_64, d_js.fnv1a_64, d_css.fnv1a_64, d_lic.fnv1a_64 };
  combined = pra_fnv1a64_update(combined, (const uint8_t *)parts, sizeof(parts));
  out_report->combined_checksum = combined;

  return (out_report->has_index_html && out_report->has_entry_js && out_report->has_style_css) ? 1 : 0;
}

int32_t pra_fixed_q16_pacer_tick_us(int32_t target_fps) {
  if (target_fps <= 0) return 16667;
  return (int32_t)((1000000LL + (target_fps / 2)) / target_fps);
}
