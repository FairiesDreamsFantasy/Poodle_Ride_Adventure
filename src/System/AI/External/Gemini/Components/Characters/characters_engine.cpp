/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <cmath>

namespace pra::gemini::components::characters {

inline double wrapHeadingDegrees(double deg) noexcept {
  double r = std::fmod(deg, 360.0);
  return r < 0.0 ? r + 360.0 : r;
}

} // namespace pra::gemini::components::characters
