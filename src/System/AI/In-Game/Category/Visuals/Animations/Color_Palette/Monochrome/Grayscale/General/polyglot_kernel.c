/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <math.h>
#include <stdint.h>

double pra_system_ai_in_game_category_visuals_animations_color_palette_monochrome_grayscale_general_step_60fps(double raw_delta_ms, double speed_fps) {
  const double clamped_ms = raw_delta_ms < 1.0 ? 1.0 : (raw_delta_ms > 50.0 ? 50.0 : raw_delta_ms);
  return speed_fps * (clamped_ms / 1000.0);
}
