/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <algorithm>
#include <cmath>

namespace pra::visuals {

struct SphericalPoint3D {
  double sx;
  double sy;
  double depth_scale;
};

SphericalPoint3D project_3d_spherical(double wx, double wy, double wz, double focal_px) noexcept {
  const double safe_z = std::max(8.0, wz);
  const double scale = focal_px / safe_z;
  return SphericalPoint3D{wx * scale, wy * scale, scale};
}

double compute_60fps_ema_delta(double prev_ema_ms, double raw_delta_ms, double alpha) noexcept {
  const double clamped = std::clamp(raw_delta_ms, 1.0, 50.0);
  return alpha * clamped + (1.0 - alpha) * prev_ema_ms;
}

}  // namespace pra::visuals
