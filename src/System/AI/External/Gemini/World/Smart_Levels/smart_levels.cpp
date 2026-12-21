/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <algorithm>

namespace pra::gemini::smart_levels {

constexpr int32_t computeObstacleCount(int32_t lengthFeet, int32_t spacingFeet) noexcept {
  const int32_t usable = std::max(0, lengthFeet - 160);
  const int32_t step = std::max(45, spacingFeet);
  return usable / step;
}

} // namespace pra::gemini::smart_levels
