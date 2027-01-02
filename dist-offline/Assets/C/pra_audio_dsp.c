/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
#include <math.h>
#include <stdint.h>

double pra_biquad_step(
    double x, double b0, double b1, double b2,
    double a1, double a2,
    double x1, double x2, double y1, double y2) {
  return b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
}

double pra_linear_gain_ramp(double current_gain, double target_gain, double step_rate) {
  const double diff = target_gain - current_gain;
  if (fabs(diff) <= step_rate) return target_gain;
  return current_gain + (diff > 0.0 ? step_rate : -step_rate);
}
