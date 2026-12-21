/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>
#include <cmath>

namespace pra::system_ai_in_game_category_components_animal_selection {

struct KernelMetrics {
  double frame_budget_ms;
  double normalized_frames;
  double domain_scale;
};

inline KernelMetrics evaluate_60fps(double raw_delta_ms, double scale_hint = 1.0) noexcept {
  constexpr double kBudgetMs = 1000.0 / 60.0;
  const double clamped = std::clamp(raw_delta_ms, 1.0, 50.0);
  return KernelMetrics{kBudgetMs, clamped / kBudgetMs, std::max(0.0, scale_hint)};
}

}  // namespace pra::system_ai_in_game_category_components_animal_selection
