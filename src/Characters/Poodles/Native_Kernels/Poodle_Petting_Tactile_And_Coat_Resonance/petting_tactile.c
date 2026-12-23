/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "petting_tactile.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_d(double x, double lo, double hi) {
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

double pra_pdl_pet_gain_for_profile(PraPdlPettingProfileId id) {
    switch (id) {
        case PRA_PDL_PET_ABIGAY:  return PRA_PDL_PET_GAIN_ABIGAY;
        case PRA_PDL_PET_ANNINNE: return PRA_PDL_PET_GAIN_ANNINNE;
        case PRA_PDL_PET_DYMOND:  return PRA_PDL_PET_GAIN_DYMOND;
        case PRA_PDL_PET_ABIGAIL: return PRA_PDL_PET_GAIN_ABIGAIL;
        case PRA_PDL_PET_UNKNOWN:
        default:
            /* Zero-Fallback Policy */
            return 0.0;
    }
}

void pra_pdl_pet_init(PraPdlPettingState *st, PraPdlPettingProfileId id) {
    if (!st) return;
    st->profile_id = id;
    st->target_gain = pra_pdl_pet_gain_for_profile(id);
    st->curl_compression_mm = 0.0;
    st->curl_velocity_mm_s = 0.0;
    st->friction_audio_rms = 0.0;
    st->warmth_affection_norm = 0.0;
    st->biquad_z1 = 0.0;
    st->biquad_z2 = 0.0;
    st->crafted_route_verified = (st->target_gain > 0.0);
}

double pra_pdl_pet_step(
    PraPdlPettingState *st,
    double palm_pressure_n,
    double stroke_speed_mps,
    double dt_sec,
    double sample_rate_hz
) {
    if (!st || !st->crafted_route_verified || dt_sec <= 0.0) return 0.0;
    double dt = clamp_d(dt_sec, 1e-6, 0.05);
    double pressure = clamp_d(palm_pressure_n, 0.0, 45.0);
    double speed = clamp_d(fabs(stroke_speed_mps), 0.0, 2.5);

    /* Kelvin-Voigt curl viscoelastic spring (k = 1.65 N/mm, c = 0.14 N*s/mm) */
    double eq_disp = pressure / 1.65;
    double accel = 320.0 * (eq_disp - st->curl_compression_mm) - 34.0 * st->curl_velocity_mm_s;
    st->curl_velocity_mm_s += accel * dt;
    st->curl_compression_mm = clamp_d(st->curl_compression_mm + st->curl_velocity_mm_s * dt, 0.0, 28.0);

    /* Stribeck smooth brush excitation proportional to stroke speed & curl compression */
    double excitation = (speed * 0.48 + 0.04) * (0.3 + 0.7 * (st->curl_compression_mm / 18.0));
    double fs = (sample_rate_hz > 8000.0) ? sample_rate_hz : 48000.0;
    double w0 = 2.0 * M_PI * (340.0 + 480.0 * speed) / fs;
    double alpha = sin(w0) / (2.0 * 1.45);
    double norm = 1.0 / (1.0 + alpha);
    double b0 = alpha * norm;
    double a1 = (-2.0 * cos(w0)) * norm;
    double a2 = (1.0 - alpha) * norm;

    double lp_step = b0 * excitation + st->biquad_z1;
    st->biquad_z1 = -a1 * lp_step + st->biquad_z2;
    st->biquad_z2 = -b0 * excitation - a2 * lp_step;

    st->friction_audio_rms = st->target_gain * clamp_d(fabs(lp_step) + 0.28 * excitation, 0.0, 1.0);
    double aff_delta = (pressure > 0.1 && speed > 0.02) ? (0.32 * dt) : (-0.08 * dt);
    st->warmth_affection_norm = clamp_d(st->warmth_affection_norm + aff_delta, 0.0, 1.0);
    return st->friction_audio_rms;
}

bool pra_pdl_pet_verify_gain_lock(const PraPdlPettingState *st) {
    if (!st || !st->crafted_route_verified) return false;
    double expected = pra_pdl_pet_gain_for_profile(st->profile_id);
    return expected > 0.0 && fabs(st->target_gain - expected) <= 1e-12;
}
