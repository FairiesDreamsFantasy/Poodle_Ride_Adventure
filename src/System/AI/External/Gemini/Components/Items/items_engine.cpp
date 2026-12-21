/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>

namespace pra::gemini::components::items {

constexpr bool withinPickupRadius(double dx, double dy, double radiusFeet) noexcept {
  return (dx * dx + dy * dy) <= (radiusFeet * radiusFeet);
}

} // namespace pra::gemini::components::items
