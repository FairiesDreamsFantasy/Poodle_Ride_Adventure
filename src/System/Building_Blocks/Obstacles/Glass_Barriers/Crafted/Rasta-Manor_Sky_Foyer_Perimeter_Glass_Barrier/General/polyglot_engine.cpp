/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>

namespace pra::system_building_blocks_obstacles_glass_barriers_crafted_rasta_manor_sky_foyer_perimeter_glass_barrier_general {
inline double normalize_60fps(double raw_delta_ms) noexcept {
  constexpr double kBudgetMs = 1000.0 / 60.0;
  return std::clamp(raw_delta_ms, 1.0, 50.0) / kBudgetMs;
}
}
