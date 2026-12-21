/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <algorithm>

namespace pra::gemini::arena {

struct ArenaSpawnFrame {
  int32_t widthFeet;
  int32_t lengthFeet;

  constexpr int32_t centerSpawnX() const noexcept { return std::max(10, widthFeet / 2); }
  constexpr int32_t safeNorthFacingY() const noexcept { return 24; }
};

} // namespace pra::gemini::arena
