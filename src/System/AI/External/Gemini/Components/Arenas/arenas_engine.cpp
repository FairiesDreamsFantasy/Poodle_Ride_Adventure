/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <algorithm>

namespace pra::gemini::components::arenas {

constexpr int32_t gridCellIndex(int32_t gx, int32_t gy, int32_t cols) noexcept {
  return std::max(0, gy) * std::max(1, cols) + std::max(0, gx);
}

} // namespace pra::gemini::components::arenas
