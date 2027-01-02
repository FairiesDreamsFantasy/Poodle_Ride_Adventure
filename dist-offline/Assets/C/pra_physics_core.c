/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <math.h>
#include <stdint.h>

double pra_arc_distance_step(double s_feet, double speed_fps, double dt_sec, double track_len_ft) {
  double next_s = s_feet + speed_fps * dt_sec;
  if (next_s < 0.0) return 0.0;
  if (track_len_ft > 0.0 && next_s > track_len_ft) return track_len_ft;
  return next_s;
}

double pra_bearing_cos(double heading_deg) {
  const double rad = heading_deg * (3.14159265358979323846 / 180.0);
  return cos(rad);
}

double pra_bearing_sin(double heading_deg) {
  const double rad = heading_deg * (3.14159265358979323846 / 180.0);
  return sin(rad);
}

int32_t pra_aabb_intersects(
    double min_x1, double max_x1, double min_y1, double max_y1,
    double min_x2, double max_x2, double min_y2, double max_y2) {
  return (min_x1 <= max_x2 && max_x1 >= min_x2 &&
          min_y1 <= max_y2 && max_y1 >= min_y2) ? 1 : 0;
}
