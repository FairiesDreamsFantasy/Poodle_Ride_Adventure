/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

double pra_root_60fps_step(double raw_delta_ms) {
  const double budget_ms = 1000.0 / 60.0;
  const double clamped = raw_delta_ms < 1.0 ? 1.0 : (raw_delta_ms > 50.0 ? 50.0 : raw_delta_ms);
  return clamped / budget_ms;
}

int32_t pra_root_q16_scale(int32_t val, int32_t factor_q16) {
  return (int32_t)(((int64_t)val * (int64_t)factor_q16) >> 16);
}
