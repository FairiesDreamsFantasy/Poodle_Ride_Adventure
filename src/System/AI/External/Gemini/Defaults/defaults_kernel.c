/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

int32_t pra_defaults_remaining_ms(int32_t budget_ms, int32_t elapsed_ms) {
  int32_t rem = budget_ms - elapsed_ms;
  return rem > 0 ? rem : 0;
}
