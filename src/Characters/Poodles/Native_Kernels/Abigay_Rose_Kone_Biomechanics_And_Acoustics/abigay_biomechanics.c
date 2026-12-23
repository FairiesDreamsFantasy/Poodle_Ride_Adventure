/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "abigay_biomechanics.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_unit(double v) {
    if (v < 0.0) return 0.0;
    if (v > 1.0) return 1.0;
    return v;
}

void pra_pdl_abigay_init(PraPdlAbigayKinetics *st) {
    if (!st) return;
    st->phase_norm = 0.0;
    st->elapsed_ms = 0.0;
    st->poodle_y_offset = 0.0;
    st->rider_lean_y_offset = 0.0;
    st->head_y_offset = 0.0;
    st->nose_mirror_radiance = 1.0;
    st->echo_tap_1_gain = 0.34;
    st->echo_tap_2_gain = 0.18;
    st->beat_index = 1u;
    st->mode = PRA_PDL_ABIGAY_IDLE;
    st->dry_nose_verified = true;
    st->head_stability_locked = true;
}

double pra_pdl_abigay_dry_nose_brdf(double cos_half_angle, double roughness) {
    double ndh = clamp_unit(cos_half_angle);
    double r = (roughness > 0.05) ? roughness : PRA_PDL_ABIGAY_NOSE_ROUGHNESS;
    double alpha = r * r;
    double a2 = alpha * alpha;
    double denom = (ndh * ndh) * (a2 - 1.0) + 1.0;
    double ndf = a2 / (M_PI * denom * denom);
    /* Normalized warm dry mirror highlight capped for high-key highlights */
    double f0 = 0.042;
    double fresnel = f0 + (1.0 - f0) * pow(1.0 - ndh, 5.0);
    return (ndf * fresnel) / (1.0 + ndf * 0.08);
}

double pra_pdl_abigay_nyhabinghi_pulse(double phase_norm, bool very_slow) {
    double p = phase_norm - floor(phase_norm);
    /* Nyhabinghi slow / very-slow triad stress accents: 1-and-3 heartbeat cadence */
    double d1 = fabs(p - 0.00);
    double d2 = fabs(p - 0.3125);
    double d3 = fabs(p - 0.6250);
    double width = very_slow ? 0.085 : 0.065;
    double e1 = exp(-(d1 * d1) / (2.0 * width * width));
    double e2 = 0.72 * exp(-(d2 * d2) / (2.0 * width * width));
    double e3 = 0.90 * exp(-(d3 * d3) / (2.0 * width * width));
    return clamp_unit(e1 + e2 + e3);
}

double pra_pdl_abigay_gallop_vertical_bob(double phase_norm, uint32_t *out_beat_123) {
    double p = phase_norm - floor(phase_norm);
    uint32_t beat = 1u;
    if (p >= (2.0 / 3.0)) {
        beat = 3u;
    } else if (p >= (1.0 / 3.0)) {
        beat = 2u;
    }
    if (out_beat_123) *out_beat_123 = beat;
    /* 1-2-3 beat amplitude envelope over 400ms cycle */
    double fundamental = sin(2.0 * M_PI * p);
    double triple = 0.32 * sin(6.0 * M_PI * p - 0.25);
    return (0.68 * fundamental + triple);
}

void pra_pdl_abigay_step(
    PraPdlAbigayKinetics *st,
    PraPdlAbigayGaitMode mode,
    double dt_ms,
    double rider_lean_delta,
    double cos_view_angle,
    bool indoor_echo_active
) {
    if (!st || dt_ms < 0.0) return;
    double period_ms = PRA_PDL_ABIGAY_GALLOP_PERIOD_MS;
    if (mode == PRA_PDL_ABIGAY_NYHABINGHI_SLOW) period_ms = 820.0;
    else if (mode == PRA_PDL_ABIGAY_NYHABINGHI_VERY_SLOW) period_ms = 1180.0;
    else if (mode == PRA_PDL_ABIGAY_IDLE) period_ms = 1600.0;

    st->mode = mode;
    st->elapsed_ms += dt_ms;
    st->phase_norm = fmod(st->phase_norm + (dt_ms / period_ms), 1.0);
    st->rider_lean_y_offset = rider_lean_delta;

    double bob = 0.0;
    if (mode == PRA_PDL_ABIGAY_GALLOP_123) {
        bob = 3.25 * pra_pdl_abigay_gallop_vertical_bob(st->phase_norm, &st->beat_index);
    } else if (mode == PRA_PDL_ABIGAY_NYHABINGHI_SLOW || mode == PRA_PDL_ABIGAY_NYHABINGHI_VERY_SLOW) {
        bool very_slow = (mode == PRA_PDL_ABIGAY_NYHABINGHI_VERY_SLOW);
        bob = (very_slow ? 1.15 : 1.75) * pra_pdl_abigay_nyhabinghi_pulse(st->phase_norm, very_slow);
        st->beat_index = (uint32_t)(floor(st->phase_norm * 3.0)) + 1u;
    } else if (mode == PRA_PDL_ABIGAY_JUMP_ARC) {
        bob = 5.0 * sin(M_PI * clamp_unit(st->phase_norm));
        st->beat_index = 1u;
    } else {
        bob = 0.45 * sin(2.0 * M_PI * st->phase_norm);
        st->beat_index = 1u;
    }

    /* Standardized Head Stability: strictly locked to poodle_y_offset, decoupled from rider_lean_y_offset */
    st->poodle_y_offset = bob;
    st->head_y_offset = st->poodle_y_offset;
    st->head_stability_locked = true;
    st->dry_nose_verified = true;
    st->nose_mirror_radiance = pra_pdl_abigay_dry_nose_brdf(cos_view_angle, PRA_PDL_ABIGAY_NOSE_ROUGHNESS);
    st->echo_tap_1_gain = indoor_echo_active ? 0.34 : 0.0;
    st->echo_tap_2_gain = indoor_echo_active ? 0.18 : 0.0;
}

PraPdlAbigayBarkEnvelope pra_pdl_abigay_synthesize_bark(bool use_classic_mode, double pitch_scale) {
    PraPdlAbigayBarkEnvelope env;
    double scale = (pitch_scale > 0.25 && pitch_scale < 4.0) ? pitch_scale : 1.0;
    env.peak_gain = PRA_PDL_ABIGAY_BARK_MAIN_GAIN; /* Strictly 0.5125 (+2.5% above baseline) */
    env.carrier_hz = (use_classic_mode ? 620.0 : 685.0) * scale;
    env.modulator_hz = (use_classic_mode ? 110.0 : 148.0) * scale;
    env.duration_ms = use_classic_mode ? 185.0 : 210.0;
    env.tap1_delay_ms = PRA_PDL_ABIGAY_ECHO_PRIMARY_MS;
    env.tap2_delay_ms = PRA_PDL_ABIGAY_ECHO_SECONDARY_MS;
    env.is_bow_default = !use_classic_mode;
    return env;
}

bool pra_pdl_abigay_verify_head_invariant(const PraPdlAbigayKinetics *st, double epsilon) {
    if (!st) return false;
    double eps = (epsilon > 0.0) ? epsilon : 1e-9;
    return fabs(st->head_y_offset - st->poodle_y_offset) <= eps;
}
