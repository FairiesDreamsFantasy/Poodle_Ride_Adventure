/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_smart_level_runway_feet(int32_t length_feet, int32_t margin_feet) {
  int32_t usable = length_feet - margin_feet;
  return usable > 0 ? usable : 0;
}
