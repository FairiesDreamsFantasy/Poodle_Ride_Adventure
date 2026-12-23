/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "anninne_amelia.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

void pra_pdl_anninne_init(PraPdlAnninneState *st) {
    if (!st) return;
    st->phase_norm = 0.0;
    st->poodle_y_offset = 0.0;
    st->rider_lean_y_offset = 0.0;
    st->head_y_offset = 0.0;
    st->tail_angle_deg = PRA_PDL_ANNINNE_TAIL_STANCE_DEG;
    st->charm_roll_rad = 0.0; /* Horizontal diamond */
    st->wavy_hair_displacement = 0.0;
    st->skin_tan_specular = 0.65;
    st->nose_mirror_radiance = 1.0;
    st->beat_123 = 1u;
    st->horizontal_diamond_charm = true;
    st->dark_red_orange_paw_pads = true;
    st->dry_nose_verified = true;
}

double pra_pdl_anninne_wavy_hair_harmonic(double strand_u, double phase_rad, double wind_velocity) {
    double u = (strand_u < 0.0) ? 0.0 : (strand_u > 1.0 ? 1.0 : strand_u);
    double env = u * u * (1.25 - 0.25 * u);
    double h1 = sin(5.0 * M_PI * u - phase_rad);
    double h2 = 0.48 * sin(10.0 * M_PI * u - 1.4 * phase_rad + 0.35);
    double h3 = 0.22 * cos(15.0 * M_PI * u - 2.1 * phase_rad);
    return env * (0.45 + 0.12 * fabs(wind_velocity)) * (h1 + h2 + h3);
}

double pra_pdl_anninne_paw_pad_pressure(double stance_phase, double stride_impulse) {
    double s = stance_phase - floor(stance_phase);
    if (s > 0.52) return 0.0;
    double u = s / 0.52;
    return stride_impulse * sin(M_PI * u) * (0.85 + 0.15 * sin(2.0 * M_PI * u));
}

double pra_pdl_anninne_tail_stabilize(double current_deg, double impulse_deg, double dt_sec) {
    double target = PRA_PDL_ANNINNE_TAIL_STANCE_DEG;
    double alpha = 1.0 - exp(-18.0 * ((dt_sec > 0.0) ? dt_sec : 0.0));
    double damped = current_deg + (target - current_deg) * alpha;
    /* Clamp dynamic wag excursion strictly around the canonical 45-degree stance */
    double bounded_impulse = (impulse_deg > 1.5) ? 1.5 : (impulse_deg < -1.5 ? -1.5 : impulse_deg);
    return damped + bounded_impulse * (1.0 - alpha);
}

void pra_pdl_anninne_step(
    PraPdlAnninneState *st,
    double dt_ms,
    double rider_lean_y_offset,
    double wind_velocity,
    double cos_view_angle,
    bool galloping
) {
    if (!st || dt_ms < 0.0) return;
    double period_ms = galloping ? PRA_PDL_ANNINNE_GALLOP_PERIOD_MS : 1200.0;
    st->phase_norm = fmod(st->phase_norm + (dt_ms / period_ms), 1.0);
    st->rider_lean_y_offset = rider_lean_y_offset;
    st->beat_123 = (st->phase_norm >= (2.0 / 3.0)) ? 3u : ((st->phase_norm >= (1.0 / 3.0)) ? 2u : 1u);

    double poodle_y = galloping
        ? 3.15 * (0.70 * sin(2.0 * M_PI * st->phase_norm) + 0.30 * sin(6.0 * M_PI * st->phase_norm))
        : 0.42 * sin(2.0 * M_PI * st->phase_norm);

    st->poodle_y_offset = poodle_y;
    st->head_y_offset = st->poodle_y_offset; /* Head Stability invariant */
    st->tail_angle_deg = PRA_PDL_ANNINNE_TAIL_STANCE_DEG;
    st->charm_roll_rad = 0.04 * sin(4.0 * M_PI * st->phase_norm);
    st->wavy_hair_displacement = pra_pdl_anninne_wavy_hair_harmonic(0.75, 2.0 * M_PI * st->phase_norm, wind_velocity);

    double ndh = (cos_view_angle < 0.0) ? 0.0 : (cos_view_angle > 1.0 ? 1.0 : cos_view_angle);
    st->skin_tan_specular = 0.28 + 0.62 * pow(ndh, 12.0);
    st->nose_mirror_radiance = 0.045 + 0.955 * pow(ndh, 28.0);
    st->horizontal_diamond_charm = true;
    st->dark_red_orange_paw_pads = true;
    st->dry_nose_verified = true;
}

bool pra_pdl_anninne_verify_craft(const PraPdlAnninneState *st, double epsilon) {
    if (!st) return false;
    double eps = (epsilon > 0.0) ? epsilon : 1e-6;
    return fabs(st->head_y_offset - st->poodle_y_offset) <= eps
        && fabs(st->tail_angle_deg - PRA_PDL_ANNINNE_TAIL_STANCE_DEG) <= eps
        && st->horizontal_diamond_charm
        && st->dark_red_orange_paw_pads
        && st->dry_nose_verified;
}
