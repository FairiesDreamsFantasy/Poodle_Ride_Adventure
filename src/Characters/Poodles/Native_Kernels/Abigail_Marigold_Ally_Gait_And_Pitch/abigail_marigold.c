/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "abigail_marigold.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

void pra_pdl_abigail_init(PraPdlAbigailState *st) {
    if (!st) return;
    st->phase_norm = 0.0;
    st->poodle_y_offset = 0.0;
    st->rider_lean_y_offset = 0.0;
    st->head_y_offset = 0.0;
    st->coat_shading_factor = 0.88;
    st->slender_head_width = PRA_PDL_ABIGAIL_SLENDER_ASPECT;
    st->nose_mirror_radiance = 1.0;
    st->bark_pitch_hz = 715.0;
    st->beat_123 = 1u;
    st->dry_nose_verified = true;
}

double pra_pdl_abigail_slender_profile_x(double normalized_y, double base_radius) {
    double y = (normalized_y < -1.0) ? -1.0 : (normalized_y > 1.0 ? 1.0 : normalized_y);
    double r = (base_radius > 0.0) ? base_radius : 1.0;
    /* Slender cranial ellipsoid taper */
    return r * PRA_PDL_ABIGAIL_SLENDER_ASPECT * sqrt(fmax(0.0, 1.0 - y * y));
}

double pra_pdl_abigail_marigold_coat_shade(double radial_u, double light_dot_n) {
    double u = (radial_u < 0.0) ? 0.0 : (radial_u > 1.0 ? 1.0 : radial_u);
    double nl = (light_dot_n < 0.0) ? 0.0 : (light_dot_n > 1.0 ? 1.0 : light_dot_n);
    double half_lambert = pow(0.5 * nl + 0.5, 2.0);
    double core_blend = (1.0 - 0.28 * u) * half_lambert;
    return fmin(1.0, fmax(0.18, core_blend));
}

void pra_pdl_abigail_step(
    PraPdlAbigailState *st,
    double dt_ms,
    double rider_lean_y_offset,
    double light_dot_n,
    double cos_view_angle,
    bool galloping
) {
    if (!st || dt_ms < 0.0) return;
    /* Standardized "AA" 300ms rapid 1-2-3 gallop cadence */
    double period_ms = galloping ? PRA_PDL_ABIGAIL_GALLOP_PERIOD_MS : 1120.0;
    st->phase_norm = fmod(st->phase_norm + (dt_ms / period_ms), 1.0);
    st->rider_lean_y_offset = rider_lean_y_offset;
    st->beat_123 = (st->phase_norm >= (2.0 / 3.0)) ? 3u : ((st->phase_norm >= (1.0 / 3.0)) ? 2u : 1u);

    double poodle_y = galloping
        ? 3.05 * (0.65 * sin(2.0 * M_PI * st->phase_norm) + 0.35 * sin(6.0 * M_PI * st->phase_norm - 0.15))
        : 0.40 * sin(2.0 * M_PI * st->phase_norm);

    st->poodle_y_offset = poodle_y;
    st->head_y_offset = poodle_y; /* Head Stability invariant */
    st->coat_shading_factor = pra_pdl_abigail_marigold_coat_shade(0.45, light_dot_n);
    st->slender_head_width = pra_pdl_abigail_slender_profile_x(0.0, 1.0);
    double ndh = (cos_view_angle < 0.0) ? 0.0 : (cos_view_angle > 1.0 ? 1.0 : cos_view_angle);
    st->nose_mirror_radiance = 0.044 + 0.956 * pow(ndh, 28.0);
    st->dry_nose_verified = true;
}

bool pra_pdl_abigail_verify_head_invariant(const PraPdlAbigailState *st, double epsilon) {
    if (!st) return false;
    return fabs(st->head_y_offset - st->poodle_y_offset) <= ((epsilon > 0.0) ? epsilon : 1e-9);
}
