/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>

namespace pra::gemini::paradigms {

enum class RenderBitmask : uint32_t {
  TwoD = 1u << 0,
  SimulatedThreeD = 1u << 1,
  TrueThreeD = 1u << 2,
  Polygon = 1u << 3,
  Pixelated = 1u << 4,
};

constexpr uint32_t combineHybridMask(RenderBitmask a, RenderBitmask b) noexcept {
  return static_cast<uint32_t>(a) | static_cast<uint32_t>(b);
}

} // namespace pra::gemini::paradigms
