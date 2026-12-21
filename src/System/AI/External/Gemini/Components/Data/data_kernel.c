/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>
#include <stddef.h>

uint32_t pra_data_stream_hash(const uint8_t* data, size_t len) {
  uint32_t h = 216613626u;
  for (size_t i = 0; i < len; ++i) {
    h = (h * 33u) ^ data[i];
  }
  return h;
}
