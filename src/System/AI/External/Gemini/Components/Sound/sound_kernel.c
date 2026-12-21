/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_sound_blend_delay_ms(int32_t direct_ms, int32_t reflected_ms) {
  return (direct_ms * 3 + reflected_ms) / 4;
}
