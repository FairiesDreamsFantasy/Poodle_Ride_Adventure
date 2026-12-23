/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Kernel (C11 Implementation)
 */

#include "eyring_norris_reverb_kernel.h"

#include <math.h>
#include <string.h>

#ifndef PRA_PI
#define PRA_PI 3.14159265358979323846
#endif

static double pra_enr_clamp(double v, double lo, double hi) {
    if (!isfinite(v)) { return lo; }
    if (v < lo) { return lo; }
    if (v > hi) { return hi; }
    return v;
}

static float pra_enr_sanitize(float v) {
    if (!isfinite(v)) { return 0.0f; }
    if (fabsf(v) < 1e-24f) { return 0.0f; }
    if (v > 2.0f) { return 2.0f; }
    if (v < -2.0f) { return -2.0f; }
    return v;
}

double pra_iso9613_air_absorption_m(
    double freq_hz,
    double temp_c,
    double rel_humidity_pct
) {
    /*
     * ISO 9613-1 acoustic attenuation in air converted from dB/m to power-decay
     * coefficient m (Np/m) for Eyring-Norris 4*m*V air absorption term.
     */
    double f = pra_enr_clamp(freq_hz, 63.0, 16000.0);
    double t_k = pra_enr_clamp(temp_c + 273.15, 240.0, 330.0);
    double t_rel = t_k / 293.15;
    double rh = pra_enr_clamp(rel_humidity_pct, 5.0, 100.0);

    /* Saturation vapor pressure ratio (psat / p0) */
    double c_sat = -6.8346 * pow(273.16 / t_k, 1.261) + 4.6151;
    double h_mol = rh * pow(10.0, c_sat);

    /* Oxygen and nitrogen vibrational relaxation frequencies (Hz) */
    double fr_o = 24.0 + 4.04e4 * h_mol * ((0.02 + h_mol) / (0.391 + h_mol));
    double fr_n = pow(t_rel, -0.5) *
                  (9.0 + 280.0 * h_mol * exp(-4.170 * (pow(t_rel, -1.0 / 3.0) - 1.0)));

    double f2 = f * f;
    double term_classic = 1.84e-11 * sqrt(t_rel);
    double term_o2 = 0.01275 * exp(-2239.1 / t_k) / (fr_o + f2 / fr_o);
    double term_n2 = 0.1068 * exp(-3352.0 / t_k) / (fr_n + f2 / fr_n);

    double alpha_db_m = 8.686 * f2 * (term_classic + pow(t_rel, -2.5) * (term_o2 + term_n2));
    double m_power = alpha_db_m / 4.342944819;
    return pra_enr_clamp(m_power, 0.0001, 0.08);
}

void pra_derive_eyring_reverb_params(
    const pra_room_cavity_t *cavity,
    double sample_rate_hz,
    pra_reverb_parameters_t *out_params
) {
    if (!cavity || !out_params) {
        return;
    }
    memset(out_params, 0, sizeof(*out_params));
    double fs = pra_enr_clamp(sample_rate_hz, 22050.0, 192000.0);

    double w_m = pra_enr_clamp(cavity->width_ft, 4.0, 5000.0) * PRA_FT_TO_METERS;
    double l_m = pra_enr_clamp(cavity->length_ft, 4.0, 5000.0) * PRA_FT_TO_METERS;
    double h_m = pra_enr_clamp(cavity->ceiling_ft, 7.0, 200.0) * PRA_FT_TO_METERS;

    double vol = w_m * l_m * h_m;
    double s_floor = w_m * l_m;
    double s_walls = 2.0 * (w_m + l_m) * h_m;
    double s_total = 2.0 * s_floor + s_walls;

    double a_floor = pra_enr_clamp(cavity->floor_alpha, 0.01, 0.99);
    double a_ceil = pra_enr_clamp(cavity->ceiling_alpha, 0.01, 0.99);
    double a_wall = pra_enr_clamp(cavity->wall_alpha, 0.01, 0.99);

    if (cavity->enclosure == PRA_ENCLOSURE_OUTDOOR_COURTYARD) {
        /* Open sky radiates sound energy upward with near-unity effective ceiling absorption */
        a_ceil = 0.99;
        a_wall = pra_enr_clamp(a_wall + 0.55, 0.65, 0.98);
    }

    double sabin_area = s_floor * a_floor + s_floor * a_ceil + s_walls * a_wall;
    double alpha_bar = pra_enr_clamp(sabin_area / s_total, 0.015, 0.985);
    double m_air = pra_iso9613_air_absorption_m(
        2000.0,
        cavity->temperature_c,
        cavity->relative_humidity_pct
    );

    out_params->volume_m3 = vol;
    out_params->surface_area_m2 = s_total;
    out_params->mean_absorption = alpha_bar;
    out_params->air_attenuation_m = m_air;

    /* Strict dry-zone rules for open porches, archways, and Meditation Hall */
    if (cavity->enclosure == PRA_ENCLOSURE_OPEN_PORCH ||
        cavity->enclosure == PRA_ENCLOSURE_ARCHWAY ||
        cavity->enclosure == PRA_ENCLOSURE_MEDITATION_HALL) {
        out_params->bypass_dry_zone = true;
        out_params->rt60_sec = 0.0;
        out_params->wet_gain = 0.0;
        out_params->dry_gain = 1.0;
        out_params->schroeder_feedback = 0.0;
        out_params->hf_damping_hz = pra_enr_clamp(0.42 * fs, 1000.0, 18000.0);
        return;
    }

    /* Eyring-Norris-Knudsen RT60 equation */
    double denom = -s_total * log(1.0 - alpha_bar) + 4.0 * m_air * vol;
    double rt60 = denom > 1e-6 ? (0.161 * vol) / denom : 0.35;
    rt60 = pra_enr_clamp(rt60, 0.08, 6.5);

    /* Room Constant R and Critical Distance Dc (Q = 1.6 quadruped source directivity) */
    double room_const = (s_total * alpha_bar) / (1.0 - alpha_bar);
    double crit_dist = 0.141 * sqrt(1.6 * room_const);
    double r_list = pra_enr_clamp(cavity->listener_distance_m, 0.6, 40.0);

    /* Direct-to-reverberant ratio derives wet/dry balance physically */
    double rev_energy_ratio = (r_list * r_list) / (crit_dist * crit_dist + r_list * r_list);
    double wet = pra_enr_clamp(0.10 + 0.48 * rev_energy_ratio, 0.04, 0.58);
    if (cavity->enclosure == PRA_ENCLOSURE_OUTDOOR_COURTYARD) {
        wet *= 0.28;
        rt60 = pra_enr_clamp(rt60 * 0.45, 0.08, 0.85);
    }

    /* Mean free path & first-order image-source early reflection taps */
    double mfp_m = (4.0 * vol) / s_total;
    double pre_delay = pra_enr_clamp((0.5 * mfp_m) / PRA_SPEED_OF_SOUND_M_S, 0.004, 0.065);

    double wall_refl = sqrt(1.0 - a_wall);
    double floor_refl = sqrt(1.0 - a_floor);
    double ceil_refl = sqrt(1.0 - a_ceil);
    double tap_dists[PRA_REVERB_NUM_EARLY_TAPS] = {
        0.50 * w_m, 0.62 * w_m, 0.50 * l_m, 0.68 * l_m, 0.85 * h_m, 1.15 * h_m
    };
    double tap_refls[PRA_REVERB_NUM_EARLY_TAPS] = {
        wall_refl, wall_refl, wall_refl, wall_refl, floor_refl, ceil_refl
    };
    double tap_pans[PRA_REVERB_NUM_EARLY_TAPS] = {
        -0.75, 0.75, -0.35, 0.35, 0.0, 0.12
    };

    for (uint32_t i = 0u; i < PRA_REVERB_NUM_EARLY_TAPS; ++i) {
        double d_m = pra_enr_clamp(tap_dists[i], 1.2, 65.0);
        double delay_s = d_m / PRA_SPEED_OF_SOUND_M_S;
        double atten = (tap_refls[i] * exp(-0.5 * m_air * d_m)) / (1.0 + 0.25 * d_m);
        out_params->early_taps[i].delay_sec = delay_s;
        out_params->early_taps[i].gain = pra_enr_clamp(atten, 0.01, 0.65);
        out_params->early_taps[i].pan = tap_pans[i];
    }

    /* Representative comb loop delay tau = 0.037 s -> Schroeder g = 10^(-3*tau/RT60) */
    double feedback = pow(10.0, (-3.0 * 0.037) / rt60);
    feedback = pra_enr_clamp(feedback, 0.12, PRA_REVERB_MAX_FEEDBACK);

    /* Air + surface absorption determines HF damping cutoff below Nyquist */
    double hf_cutoff = 11500.0 * exp(-18.0 * m_air) * (1.0 - 0.35 * alpha_bar);
    hf_cutoff = pra_enr_clamp(hf_cutoff, 1400.0, 0.44 * fs);

    out_params->rt60_sec = rt60;
    out_params->room_constant_m2 = room_const;
    out_params->critical_distance_m = crit_dist;
    out_params->wet_gain = wet;
    out_params->dry_gain = sqrt(1.0 - 0.5 * wet * wet);
    out_params->pre_delay_sec = pre_delay;
    out_params->schroeder_feedback = feedback;
    out_params->hf_damping_hz = hf_cutoff;
    out_params->bypass_dry_zone = false;
}

void pra_schroeder_tank_init(pra_schroeder_tank_t *tank, double sample_rate_hz) {
    if (!tank) {
        return;
    }
    memset(tank, 0, sizeof(*tank));
    tank->sample_rate_hz = pra_enr_clamp(sample_rate_hz, 22050.0, 192000.0);
    tank->dry_gain = 1.0f;
    tank->wet_gain = 0.0f;
    tank->bypassed = true;

    /* Mutually prime delay times (in ms) scaled to sample rate; R offset by +0.55 ms for stereo width */
    static const double kCombMs[PRA_REVERB_NUM_COMBS] = {29.7, 37.1, 41.1, 43.7};
    static const double kAllpassMs[PRA_REVERB_NUM_ALLPASS] = {5.0, 1.7};

    for (uint32_t i = 0u; i < PRA_REVERB_NUM_COMBS; ++i) {
        uint32_t dl = (uint32_t)floor(kCombMs[i] * 0.001 * tank->sample_rate_hz + 0.5);
        uint32_t dr = (uint32_t)floor((kCombMs[i] + 0.55) * 0.001 * tank->sample_rate_hz + 0.5);
        if (dl < 16u) { dl = 16u; }
        if (dl >= PRA_REVERB_MAX_COMB_DELAY) { dl = PRA_REVERB_MAX_COMB_DELAY - 1u; }
        if (dr < 16u) { dr = 16u; }
        if (dr >= PRA_REVERB_MAX_COMB_DELAY) { dr = PRA_REVERB_MAX_COMB_DELAY - 1u; }
        tank->combs_l[i].delay_samples = dl;
        tank->combs_r[i].delay_samples = dr;
    }
    for (uint32_t i = 0u; i < PRA_REVERB_NUM_ALLPASS; ++i) {
        uint32_t dl = (uint32_t)floor(kAllpassMs[i] * 0.001 * tank->sample_rate_hz + 0.5);
        uint32_t dr = (uint32_t)floor((kAllpassMs[i] + 0.25) * 0.001 * tank->sample_rate_hz + 0.5);
        if (dl < 8u) { dl = 8u; }
        if (dl >= PRA_REVERB_MAX_ALLPASS_DELAY) { dl = PRA_REVERB_MAX_ALLPASS_DELAY - 1u; }
        if (dr < 8u) { dr = 8u; }
        if (dr >= PRA_REVERB_MAX_ALLPASS_DELAY) { dr = PRA_REVERB_MAX_ALLPASS_DELAY - 1u; }
        tank->allpass_l[i].delay_samples = dl;
        tank->allpass_r[i].delay_samples = dr;
        tank->allpass_l[i].feedback = 0.5f;
        tank->allpass_r[i].feedback = 0.5f;
    }
}

void pra_schroeder_tank_configure(
    pra_schroeder_tank_t *tank,
    const pra_reverb_parameters_t *params
) {
    if (!tank || !params) {
        return;
    }
    tank->bypassed = params->bypass_dry_zone;
    tank->wet_gain = (float)pra_enr_clamp(params->wet_gain, 0.0, 0.85);
    tank->dry_gain = (float)pra_enr_clamp(params->dry_gain, 0.0, 1.0);

    double damp_coeff = exp((-2.0 * PRA_PI * params->hf_damping_hz) / tank->sample_rate_hz);
    damp_coeff = pra_enr_clamp(damp_coeff, 0.02, 0.94);

    for (uint32_t i = 0u; i < PRA_REVERB_NUM_COMBS; ++i) {
        double tau_l = (double)tank->combs_l[i].delay_samples / tank->sample_rate_hz;
        double tau_r = (double)tank->combs_r[i].delay_samples / tank->sample_rate_hz;
        double rt60 = pra_enr_clamp(params->rt60_sec, 0.08, 6.5);
        double gl = params->bypass_dry_zone ? 0.0 : pra_enr_clamp(pow(10.0, (-3.0 * tau_l) / rt60), 0.0, PRA_REVERB_MAX_FEEDBACK);
        double gr = params->bypass_dry_zone ? 0.0 : pra_enr_clamp(pow(10.0, (-3.0 * tau_r) / rt60), 0.0, PRA_REVERB_MAX_FEEDBACK);

        tank->combs_l[i].feedback = (float)gl;
        tank->combs_r[i].feedback = (float)gr;
        tank->combs_l[i].damp_coeff = (float)damp_coeff;
        tank->combs_r[i].damp_coeff = (float)damp_coeff;
    }
}

void pra_schroeder_tank_reset(pra_schroeder_tank_t *tank) {
    if (!tank) {
        return;
    }
    for (uint32_t i = 0u; i < PRA_REVERB_NUM_COMBS; ++i) {
        memset(tank->combs_l[i].buffer, 0, sizeof(tank->combs_l[i].buffer));
        memset(tank->combs_r[i].buffer, 0, sizeof(tank->combs_r[i].buffer));
        tank->combs_l[i].write_idx = 0u;
        tank->combs_r[i].write_idx = 0u;
        tank->combs_l[i].lp_state = 0.0f;
        tank->combs_r[i].lp_state = 0.0f;
    }
    for (uint32_t i = 0u; i < PRA_REVERB_NUM_ALLPASS; ++i) {
        memset(tank->allpass_l[i].buffer, 0, sizeof(tank->allpass_l[i].buffer));
        memset(tank->allpass_r[i].buffer, 0, sizeof(tank->allpass_r[i].buffer));
        tank->allpass_l[i].write_idx = 0u;
        tank->allpass_r[i].write_idx = 0u;
    }
}

static float pra_comb_tick(pra_comb_filter_t *c, float input) {
    float delayed = c->buffer[c->write_idx];
    c->lp_state = pra_enr_sanitize(delayed * (1.0f - c->damp_coeff) + c->lp_state * c->damp_coeff);
    c->buffer[c->write_idx] = pra_enr_sanitize(input + c->lp_state * c->feedback);
    c->write_idx += 1u;
    if (c->write_idx >= c->delay_samples) {
        c->write_idx = 0u;
    }
    return delayed;
}

static float pra_allpass_tick(pra_allpass_filter_t *a, float input) {
    float buf_out = a->buffer[a->write_idx];
    float out = pra_enr_sanitize(-input + buf_out);
    a->buffer[a->write_idx] = pra_enr_sanitize(input + buf_out * a->feedback);
    a->write_idx += 1u;
    if (a->write_idx >= a->delay_samples) {
        a->write_idx = 0u;
    }
    return out;
}

void pra_schroeder_tank_process_block(
    pra_schroeder_tank_t *tank,
    const float *in_left,
    const float *in_right,
    float *out_left,
    float *out_right,
    size_t num_frames
) {
    if (!tank || !in_left || !in_right || !out_left || !out_right) {
        return;
    }
    if (tank->bypassed || tank->wet_gain <= 1e-6f) {
        for (size_t n = 0u; n < num_frames; ++n) {
            out_left[n] = pra_enr_sanitize(in_left[n]);
            out_right[n] = pra_enr_sanitize(in_right[n]);
        }
        return;
    }

    for (size_t n = 0u; n < num_frames; ++n) {
        float xl = pra_enr_sanitize(in_left[n]);
        float xr = pra_enr_sanitize(in_right[n]);
        float mono_feed = 0.25f * (xl + xr);

        float sum_l = 0.0f;
        float sum_r = 0.0f;
        for (uint32_t i = 0u; i < PRA_REVERB_NUM_COMBS; ++i) {
            sum_l += pra_comb_tick(&tank->combs_l[i], mono_feed);
            sum_r += pra_comb_tick(&tank->combs_r[i], mono_feed);
        }
        for (uint32_t i = 0u; i < PRA_REVERB_NUM_ALLPASS; ++i) {
            sum_l = pra_allpass_tick(&tank->allpass_l[i], sum_l);
            sum_r = pra_allpass_tick(&tank->allpass_r[i], sum_r);
        }

        out_left[n] = pra_enr_sanitize(xl * tank->dry_gain + sum_l * tank->wet_gain);
        out_right[n] = pra_enr_sanitize(xr * tank->dry_gain + sum_r * tank->wet_gain);
    }
}
