/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <algorithm>

namespace pra::gemini::world {

constexpr int32_t enforceStartingWorldOne(int32_t worldNum) noexcept {
  return std::max<int32_t>(1, worldNum);
}

} // namespace pra::gemini::world
