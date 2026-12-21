/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_q16_from_int(int32_t v) {
  return (int32_t)((uint32_t)v << 16);
}

int32_t pra_q16_mul(int32_t a, int32_t b) {
  return (int32_t)(((int64_t)a * (int64_t)b) >> 16);
}
