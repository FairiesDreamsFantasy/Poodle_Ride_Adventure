/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>

namespace pra::system_visuals_animations_monochrome_grayscale_sharpness_ultra_high_sharpness {
inline double normalize_60fps(double raw_delta_ms) noexcept {
  constexpr double kBudgetMs = 1000.0 / 60.0;
  return std::clamp(raw_delta_ms, 1.0, 50.0) / kBudgetMs;
}
}
