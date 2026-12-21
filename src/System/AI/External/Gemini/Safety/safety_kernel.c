/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>
#include <stddef.h>

uint32_t pra_safety_djb2_hash(const char* text, size_t len) {
  uint32_t h = 5381u;
  for (size_t i = 0; i < len; ++i) {
    h = ((h * 33u) ^ (uint8_t)text[i]);
  }
  return h;
}
