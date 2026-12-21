/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_paradigm_weighted_blend(int32_t primary_w, int32_t secondary_w) {
  return (primary_w * 3 + secondary_w) / 4;
}
