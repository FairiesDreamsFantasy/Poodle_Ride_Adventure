/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cmath>

namespace pra::gemini::components::input {

inline double quantizeCompass45(double deg) noexcept {
  double normalized = std::fmod(deg, 360.0);
  if (normalized < 0.0) normalized += 360.0;
  return std::fmod(std::round(normalized / 45.0) * 45.0, 360.0);
}

} // namespace pra::gemini::components::input
