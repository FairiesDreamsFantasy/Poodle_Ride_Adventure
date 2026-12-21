/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>

namespace pra::gemini::components::visuals {

struct ProjectedVertex {
  double sx;
  double sy;
  double scale;
};

inline ProjectedVertex projectPerspective(double wx, double wy, double wz, double focalLength = 420.0) noexcept {
  const double z = std::max(8.0, wz);
  const double s = focalLength / z;
  return ProjectedVertex{wx * s, wy * s, s};
}

} // namespace pra::gemini::components::visuals
