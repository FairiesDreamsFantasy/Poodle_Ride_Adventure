/**
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>

namespace pra::root {

struct FrameBudget60 {
  double target_fps = 60.0;
  double budget_ms = 1000.0 / 60.0;
};

inline double normalize_frame(double raw_delta_ms) noexcept {
  constexpr FrameBudget60 cfg{};
  const double clamped = std::clamp(raw_delta_ms, 1.0, 50.0);
  return clamped / cfg.budget_ms;
}

}  // namespace pra::root
