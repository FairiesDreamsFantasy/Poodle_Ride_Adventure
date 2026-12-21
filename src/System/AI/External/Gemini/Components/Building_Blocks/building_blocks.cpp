/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <algorithm>

namespace pra::gemini::building_blocks {

struct BlockVolume {
  int32_t widthFeet;
  int32_t lengthFeet;
  int32_t ceilingHeightFeet;

  constexpr int64_t cubicVolumeFeet() const noexcept {
    return static_cast<int64_t>(widthFeet) * lengthFeet * std::max(8, ceilingHeightFeet);
  }
};

} // namespace pra::gemini::building_blocks
