/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cstdint>
#include <vector>

namespace pra::gemini::components::data {

inline size_t rleEncodedEstimate(const std::vector<uint8_t>& buf) noexcept {
  if (buf.empty()) return 0;
  size_t runs = 1;
  for (size_t i = 1; i < buf.size(); ++i) {
    if (buf[i] != buf[i - 1]) ++runs;
  }
  return runs * 2;
}

} // namespace pra::gemini::components::data
