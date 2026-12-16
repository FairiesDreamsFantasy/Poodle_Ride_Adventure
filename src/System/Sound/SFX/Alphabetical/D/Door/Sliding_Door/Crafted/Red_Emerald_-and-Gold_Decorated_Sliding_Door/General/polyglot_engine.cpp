#include <algorithm>

namespace pra::system_sound_sfx_alphabetical_d_door_sliding_door_crafted_red_emerald_and_gold_decorated_sliding_door_general {
inline double normalize_60fps(double raw_delta_ms) noexcept {
  constexpr double kBudgetMs = 1000.0 / 60.0;
  return std::clamp(raw_delta_ms, 1.0, 50.0) / kBudgetMs;
}
}
