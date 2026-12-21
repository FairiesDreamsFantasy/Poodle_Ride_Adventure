/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <math.h>
#include <stdint.h>

double pra_characters_poodles_anninne_amelia_rose_julisus_description_step_60fps(double raw_delta_ms, double speed_fps) {
  const double clamped_ms = raw_delta_ms < 1.0 ? 1.0 : (raw_delta_ms > 50.0 ? 50.0 : raw_delta_ms);
  const double dt_sec = clamped_ms / 1000.0;
  return speed_fps * dt_sec;
}

int32_t pra_characters_poodles_anninne_amelia_rose_julisus_description_q16_scale(int32_t value, int32_t q16_factor) {
  return (int32_t)(((int64_t)value * (int64_t)q16_factor) >> 16);
}
