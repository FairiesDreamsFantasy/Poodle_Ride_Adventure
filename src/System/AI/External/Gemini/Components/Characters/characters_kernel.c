/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_character_proximity_sq(int32_t dx, int32_t dy) {
  return dx * dx + dy * dy;
}
