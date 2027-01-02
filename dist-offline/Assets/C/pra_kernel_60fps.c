/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <stdint.h>

typedef struct {
  double target_fps;
  double frame_budget_ms;
  double vsync_tolerance_ms;
  double smoothed_delta_ms;
} pra_frame_clock_t;

double pra_60fps_normalize_delta(double raw_delta_ms, double target_fps) {
  const double fps = target_fps >= 30.0 ? target_fps : 60.0;
  const double budget_ms = 1000.0 / fps;
  double clamped = raw_delta_ms;
  if (clamped < 1.0) clamped = 1.0;
  if (clamped > 50.0) clamped = 50.0;
  return clamped / budget_ms;
}

int32_t pra_60fps_should_step(double current_ms, double previous_ms, double target_fps) {
  if (previous_ms <= 0.0) return 1;
  const double fps = target_fps >= 30.0 ? target_fps : 60.0;
  const double interval = 1000.0 / fps;
  const double tol = interval * 0.12 < 1.5 ? interval * 0.12 : 1.5;
  return (current_ms - previous_ms) >= (interval - tol) ? 1 : 0;
}

double pra_60fps_update_ema(pra_frame_clock_t *clock, double raw_delta_ms, double alpha) {
  if (!clock) return 1000.0 / 60.0;
  double clamped = raw_delta_ms < 1.0 ? 1.0 : (raw_delta_ms > 50.0 ? 50.0 : raw_delta_ms);
  clock->smoothed_delta_ms = alpha * clamped + (1.0 - alpha) * clock->smoothed_delta_ms;
  return clock->smoothed_delta_ms;
}
