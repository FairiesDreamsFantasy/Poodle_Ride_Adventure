/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>

namespace pra::system_ai_in_game_category_animal_poodle_crafted_anninne_amelia_rose_julisus_general {
inline double normalize_60fps(double raw_delta_ms) noexcept {
  constexpr double kBudgetMs = 1000.0 / 60.0;
  return std::clamp(raw_delta_ms, 1.0, 50.0) / kBudgetMs;
}
}
