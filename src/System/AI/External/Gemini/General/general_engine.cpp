/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <algorithm>

namespace pra::gemini::general {

constexpr size_t estimateTokens(size_t chars, size_t words) noexcept {
  return std::max<size_t>(1, (chars / 4 + words) / 2);
}

} // namespace pra::gemini::general
