/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <string_view>

namespace pra::gemini::safety {

inline bool exceedsRepetitionLimit(std::string_view text, size_t limit = 400) noexcept {
  if (text.empty()) return false;
  size_t run = 1;
  for (size_t i = 1; i < text.size(); ++i) {
    run = (text[i] == text[i - 1]) ? (run + 1) : 1;
    if (run >= limit) return true;
  }
  return false;
}

} // namespace pra::gemini::safety
