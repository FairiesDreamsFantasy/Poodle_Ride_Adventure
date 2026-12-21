/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <vector>
#include <algorithm>

namespace pra::gemini::smart_arenas {

struct PartitionDoorway {
  int32_t centerX;
  int32_t y;
  int32_t halfWidthFeet;
};

inline PartitionDoorway buildArchedDoorway(int32_t widthFeet, int32_t bandY, uint32_t seed) noexcept {
  const int32_t halfDoor = 45;
  const int32_t rawCenter = static_cast<int32_t>(widthFeet * (0.28 + static_cast<double>(seed % 5u) * 0.11));
  const int32_t clampedCenter = std::clamp(rawCenter, 90, std::max(90, widthFeet - 90));
  return PartitionDoorway{clampedCenter, bandY, halfDoor};
}

} // namespace pra::gemini::smart_arenas
