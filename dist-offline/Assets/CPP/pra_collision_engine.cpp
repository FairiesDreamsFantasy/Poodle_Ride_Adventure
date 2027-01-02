/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>
#include <cmath>

namespace pra::collision {

struct SlabHit {
  bool hit;
  double t_entry;
  double t_exit;
};

SlabHit ray_intersect_aabb(
    double ox, double oy, double dx, double dy,
    double min_x, double min_y, double max_x, double max_y) noexcept {
  constexpr double kEps = 1e-9;
  double tmin = 0.0;
  double tmax = 1e12;

  if (std::abs(dx) < kEps) {
    if (ox < min_x || ox > max_x) return SlabHit{false, 0.0, 0.0};
  } else {
    double t1 = (min_x - ox) / dx;
    double t2 = (max_x - ox) / dx;
    if (t1 > t2) std::swap(t1, t2);
    tmin = std::max(tmin, t1);
    tmax = std::min(tmax, t2);
    if (tmin > tmax) return SlabHit{false, 0.0, 0.0};
  }

  if (std::abs(dy) < kEps) {
    if (oy < min_y || oy > max_y) return SlabHit{false, 0.0, 0.0};
  } else {
    double t1 = (min_y - oy) / dy;
    double t2 = (max_y - oy) / dy;
    if (t1 > t2) std::swap(t1, t2);
    tmin = std::max(tmin, t1);
    tmax = std::min(tmax, t2);
    if (tmin > tmax) return SlabHit{false, 0.0, 0.0};
  }

  return SlabHit{true, tmin, tmax};
}

}  // namespace pra::collision
