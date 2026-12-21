/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cmath>
#include <algorithm>

namespace pra::gemini::components::sound {

inline double inverseSquareAttenuation(double distanceFeet, double referenceFeet = 12.0) noexcept {
  const double d = std::max(1.0, distanceFeet);
  return std::clamp(referenceFeet / (referenceFeet + d * 0.25), 0.02, 1.0);
}

} // namespace pra::gemini::components::sound
