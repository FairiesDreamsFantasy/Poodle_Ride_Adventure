/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

uint32_t pra_general_backoff_ms(uint32_t attempt) {
  if (attempt > 8u) attempt = 8u;
  uint32_t ms = 250u << attempt;
  return ms > 16000u ? 16000u : ms;
}
