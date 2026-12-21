/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <math.h>
#include <stdint.h>

double pra_system_building_blocks_obstacles_glass_barriers_crafted_rasta_manor_sky_foyer_perimeter_glass_barrier_general_step_60fps(double raw_delta_ms, double speed_fps) {
  const double clamped_ms = raw_delta_ms < 1.0 ? 1.0 : (raw_delta_ms > 50.0 ? 50.0 : raw_delta_ms);
  return speed_fps * (clamped_ms / 1000.0);
}
