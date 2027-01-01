/*
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure - Native C11 Compute & Payload Integrity Core
 * Targets Linux Mint (MATE Edition) and Linux Mint Debian Edition (LMDE).
 */
#ifndef PRA_COMPUTE_CORE_H
#define PRA_COMPUTE_CORE_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct {
  uint64_t fnv1a_64;
  uint64_t byte_length;
  int32_t ok;
} pra_file_digest_t;

typedef struct {
  int32_t has_index_html;
  int32_t has_entry_js;
  int32_t has_style_css;
  int32_t has_license;
  uint64_t combined_checksum;
} pra_payload_report_t;

uint64_t pra_fnv1a64_update(uint64_t hash, const uint8_t *data, size_t len);
pra_file_digest_t pra_hash_file_fnv1a64(const char *filepath);
int32_t pra_verify_offline_payload(const char *payload_dir, pra_payload_report_t *out_report);
int32_t pra_fixed_q16_pacer_tick_us(int32_t target_fps);

#ifdef __cplusplus
}
#endif

#endif /* PRA_COMPUTE_CORE_H */
