/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Kernel (C11 Implementation)
 */

#include "spatial_hrtf_and_echo_kernel.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_d(double x, double lo, double hi) {
    if (!isfinite(x)) return lo;
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

static pra_vec3_t vec3_sub(pra_vec3_t a, pra_vec3_t b) {
    pra_vec3_t r = { a.x - b.x, a.y - b.y, a.z - b.z };
    return r;
}

static double vec3_dot(pra_vec3_t a, pra_vec3_t b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

static pra_vec3_t vec3_cross(pra_vec3_t a, pra_vec3_t b) {
    pra_vec3_t r = {
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x
    };
    return r;
}

static pra_vec3_t vec3_norm(pra_vec3_t v, pra_vec3_t fallback) {
    double len_sq = vec3_dot(v, v);
    if (!isfinite(len_sq) || len_sq < 1.0e-12) return fallback;
    double inv = 1.0 / sqrt(len_sq);
    pra_vec3_t r = { v.x * inv, v.y * inv, v.z * inv };
    return r;
}

double pra_spatial_distance_attenuation(double distance_m, double ref_dist,
                                        double max_dist, double rolloff,
                                        pra_distance_model_t model) {
    /* Strict iPadOS WebKit NaN-proof bounds: ref >= 1.0, max > ref */
    double ref = clamp_d(ref_dist, PRA_SPATIAL_MIN_REF_DISTANCE_M, PRA_SPATIAL_MAX_DISTANCE_M);
    double maxd = clamp_d(max_dist, ref + 1.0, PRA_SPATIAL_MAX_DISTANCE_M * 10.0);
    double roll = clamp_d(rolloff, 0.0, 10.0);
    double d = isfinite(distance_m) ? fabs(distance_m) : ref;
    double d_clamped = clamp_d(d, ref, maxd);

    switch (model) {
        case PRA_DIST_LINEAR: {
            double denom = maxd - ref;
            if (denom <= 1.0e-6) return 1.0;
            return clamp_d(1.0 - roll * ((d_clamped - ref) / denom), 0.0, 1.0);
        }
        case PRA_DIST_EXPONENTIAL: {
            double ratio = d_clamped / ref;
            return clamp_d(pow(ratio, -roll), 0.0, 1.0);
        }
        case PRA_DIST_INVERSE:
        default: {
            double denom = ref + roll * (d_clamped - ref);
            if (denom <= 1.0e-6) return 1.0;
            return clamp_d(ref / denom, 0.0, 1.0);
        }
    }
}

double pra_spatial_woodworth_itd(double azimuth_rad) {
    double az = clamp_d(azimuth_rad, -M_PI, M_PI);
    double abs_az = fabs(az);
    double half_pi = 0.5 * M_PI;
    double theta = (abs_az <= half_pi) ? abs_az : (M_PI - abs_az);
    double itd = (PRA_SPATIAL_HEAD_RADIUS_M / PRA_SPATIAL_SPEED_OF_SOUND_MPS) *
                 (theta + sin(theta));
    return (az >= 0.0) ? itd : -itd;
}

void pra_spatial_head_shadow_ild(double azimuth_rad, double *out_left, double *out_right) {
    double az = clamp_d(azimuth_rad, -M_PI, M_PI);
    double s = sin(az); /* +1 right, -1 left */
    /* Physically calibrated spherical-head shadow attenuation (~6.5 dB contralateral) */
    double left_g = clamp_d(0.74 - 0.26 * s, 0.35, 1.0);
    double right_g = clamp_d(0.74 + 0.26 * s, 0.35, 1.0);
    if (out_left) *out_left = left_g;
    if (out_right) *out_right = right_g;
}

double pra_spatial_doppler_ratio(pra_vec3_t src_pos, pra_vec3_t src_vel,
                                 pra_vec3_t dst_pos, pra_vec3_t dst_vel) {
    pra_vec3_t delta = vec3_sub(src_pos, dst_pos);
    double dist_sq = vec3_dot(delta, delta);
    if (!isfinite(dist_sq) || dist_sq < 1.0e-8) return 1.0;
    double inv_d = 1.0 / sqrt(dist_sq);
    pra_vec3_t dir = { delta.x * inv_d, delta.y * inv_d, delta.z * inv_d };

    double v_src = clamp_d(vec3_dot(src_vel, dir), -80.0, 80.0);
    double v_dst = clamp_d(vec3_dot(dst_vel, dir), -80.0, 80.0);
    double num = PRA_SPATIAL_SPEED_OF_SOUND_MPS + v_dst;
    double den = PRA_SPATIAL_SPEED_OF_SOUND_MPS + v_src;
    if (den < 40.0) den = 40.0;
    return clamp_d(num / den, 0.5, 2.0);
}

static void vbap_ring(double azimuth_deg, const double *angles_deg,
                      const uint32_t *channel_map, uint32_t count,
                      double *out_gains) {
    double az = azimuth_deg;
    while (az > 180.0) az -= 360.0;
    while (az <= -180.0) az += 360.0;

    for (uint32_t i = 0; i < count; ++i) {
        double a0 = angles_deg[i];
        double a1 = angles_deg[(i + 1u) % count];
        double span = a1 - a0;
        if (span <= 0.0) span += 360.0;
        double rel = az - a0;
        if (rel < 0.0) rel += 360.0;

        if (rel <= span + 1.0e-6) {
            double t = clamp_d(rel / span, 0.0, 1.0);
            double g0 = cos(t * 0.5 * M_PI);
            double g1 = sin(t * 0.5 * M_PI);
            out_gains[channel_map[i]] = g0;
            out_gains[channel_map[(i + 1u) % count]] = g1;
            return;
        }
    }
    out_gains[channel_map[0]] = 1.0;
}

void pra_spatial_vbap_51(double azimuth_rad, double out_gains[6]) {
    if (!out_gains) return;
    memset(out_gains, 0, sizeof(double) * 6u);
    static const double kAngles51[5] = { -110.0, -30.0, 0.0, 30.0, 110.0 };
    static const uint32_t kMap51[5] = { 4u, 0u, 2u, 1u, 5u }; /* SL, FL, C, FR, SR */
    double deg = clamp_d(azimuth_rad, -M_PI, M_PI) * (180.0 / M_PI);
    vbap_ring(deg, kAngles51, kMap51, 5u, out_gains);
    out_gains[3] = 0.25; /* Controlled LFE bass-management send */
}

void pra_spatial_vbap_71(double azimuth_rad, double out_gains[8]) {
    if (!out_gains) return;
    memset(out_gains, 0, sizeof(double) * 8u);
    static const double kAngles71[7] = { -135.0, -90.0, -30.0, 0.0, 30.0, 90.0, 135.0 };
    static const uint32_t kMap71[7] = { 6u, 4u, 0u, 2u, 1u, 5u, 7u }; /* RL, SL, FL, C, FR, SR, RR */
    double deg = clamp_d(azimuth_rad, -M_PI, M_PI) * (180.0 / M_PI);
    vbap_ring(deg, kAngles71, kMap71, 7u, out_gains);
    out_gains[3] = 0.25;
}

void pra_spatial_solve(const pra_spatial_listener_t *listener,
                       const pra_spatial_source_t *source,
                       pra_spatial_solution_t *out) {
    if (!listener || !source || !out) return;
    memset(out, 0, sizeof(*out));

    pra_vec3_t def_fwd = { 0.0, 0.0, -1.0 };
    pra_vec3_t def_up = { 0.0, 1.0, 0.0 };
    pra_vec3_t fwd = vec3_norm(listener->forward, def_fwd);
    pra_vec3_t up = vec3_norm(listener->up, def_up);
    pra_vec3_t def_right = { 1.0, 0.0, 0.0 };
    pra_vec3_t right = vec3_norm(vec3_cross(fwd, up), def_right);

    pra_vec3_t rel = vec3_sub(source->pos, listener->pos);
    double dist = sqrt(vec3_dot(rel, rel));
    if (!isfinite(dist)) dist = 0.0;

    double local_x = vec3_dot(rel, right);
    double local_y = vec3_dot(rel, up);
    double local_z = vec3_dot(rel, fwd);

    double az = (dist > 1.0e-6) ? atan2(local_x, local_z) : 0.0;
    double horiz = sqrt(local_x * local_x + local_z * local_z);
    double el = (dist > 1.0e-6) ? atan2(local_y, horiz) : 0.0;

    double dist_gain = pra_spatial_distance_attenuation(
        dist, source->ref_distance, source->max_distance,
        source->rolloff_factor, source->model);

    double pan = clamp_d(sin(az), -1.0, 1.0);
    double pan_angle = (pan + 1.0) * 0.25 * M_PI;
    double ild_l = 1.0, ild_r = 1.0;
    pra_spatial_head_shadow_ild(az, &ild_l, &ild_r);

    out->distance_m = dist;
    out->azimuth_rad = az;
    out->elevation_rad = el;
    out->distance_gain = dist_gain;
    out->itd_seconds = pra_spatial_woodworth_itd(az);
    out->ild_left_gain = ild_l;
    out->ild_right_gain = ild_r;
    out->stereo_left_gain = cos(pan_angle) * dist_gain * ild_l;
    out->stereo_right_gain = sin(pan_angle) * dist_gain * ild_r;
    out->doppler_pitch_ratio = pra_spatial_doppler_ratio(
        source->pos, source->velocity, listener->pos, listener->velocity);

    pra_spatial_vbap_51(az, out->surround_51);
    pra_spatial_vbap_71(az, out->surround_71);
    for (uint32_t i = 0; i < 6u; ++i) out->surround_51[i] *= dist_gain;
    for (uint32_t i = 0; i < 8u; ++i) out->surround_71[i] *= dist_gain;
}

void pra_echo_resolve_profile(pra_echo_character_id_t character,
                              pra_echo_area_class_t area,
                              pra_echo_profile_t *out) {
    if (!out) return;
    memset(out, 0, sizeof(*out));

    /* Preserve exact protected character echo delay signatures */
    if (character == PRA_ECHO_CHAR_ANNINNE_AMELIA) {
        out->primary_delay_ms = PRA_ECHO_ANNINNE_PRIMARY_MS;
        out->secondary_delay_ms = PRA_ECHO_ANNINNE_SECONDARY_MS;
    } else {
        out->primary_delay_ms = PRA_ECHO_STANDARD_PRIMARY_MS;
        out->secondary_delay_ms = PRA_ECHO_STANDARD_SECONDARY_MS;
    }

    switch (area) {
        case PRA_AREA_FOYER_GRAND:
            out->enabled = 1u;
            out->primary_gain = 0.34;
            out->secondary_gain = 0.21;
            out->feedback = 0.26;
            out->high_damping_cutoff_hz = 4600.0;
            break;
        case PRA_AREA_CHAMBER_INDOOR:
            out->enabled = 1u;
            out->primary_gain = 0.24;
            out->secondary_gain = 0.13;
            out->feedback = 0.18;
            out->high_damping_cutoff_hz = 3800.0;
            break;
        case PRA_AREA_PORCH_SEMI_OPEN:
            out->enabled = 1u;
            out->primary_gain = 0.14;
            out->secondary_gain = 0.07;
            out->feedback = 0.09;
            out->high_damping_cutoff_hz = 3100.0;
            break;
        case PRA_AREA_GARDEN_OPEN:
            out->enabled = 1u;
            out->primary_gain = 0.08;
            out->secondary_gain = 0.03;
            out->feedback = 0.04;
            out->high_damping_cutoff_hz = 2500.0;
            break;
        case PRA_AREA_DRY_BYPASS:
        default:
            out->enabled = 0u;
            out->primary_gain = 0.0;
            out->secondary_gain = 0.0;
            out->feedback = 0.0;
            out->high_damping_cutoff_hz = 8000.0;
            break;
    }
}

void pra_echo_init(pra_echo_delay_line_t *line, double sample_rate_hz,
                   const pra_echo_profile_t *profile) {
    if (!line) return;
    memset(line, 0, sizeof(*line));
    line->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 96000.0);
    if (profile) {
        line->profile = *profile;
    } else {
        pra_echo_resolve_profile(PRA_ECHO_CHAR_ABIGAY, PRA_AREA_FOYER_GRAND, &line->profile);
    }
}

void pra_echo_reset(pra_echo_delay_line_t *line) {
    if (!line) return;
    memset(line->buffer, 0, sizeof(line->buffer));
    line->write_index = 0u;
    line->lp_state = 0.0;
}

double pra_echo_read_hermite(const pra_echo_delay_line_t *line, double delay_samples) {
    if (!line) return 0.0;
    const uint32_t mask = PRA_ECHO_MAX_DELAY_SAMPLES - 1u;
    double d = clamp_d(delay_samples, 1.0, (double)(PRA_ECHO_MAX_DELAY_SAMPLES - 4u));
    uint32_t int_d = (uint32_t)floor(d);
    double frac = d - (double)int_d;

    uint32_t idx0 = (line->write_index - int_d) & mask;
    uint32_t idx_m1 = (idx0 + 1u) & mask;
    uint32_t idx1 = (idx0 - 1u) & mask;
    uint32_t idx2 = (idx0 - 2u) & mask;

    double xm1 = (double)line->buffer[idx_m1];
    double x0 = (double)line->buffer[idx0];
    double x1 = (double)line->buffer[idx1];
    double x2 = (double)line->buffer[idx2];

    /* 4-point cubic Hermite interpolation */
    double c0 = x0;
    double c1 = 0.5 * (x1 - xm1);
    double c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2;
    double c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1);
    return ((c3 * frac + c2) * frac + c1) * frac + c0;
}

double pra_echo_process_sample(pra_echo_delay_line_t *line, double input) {
    if (!line) return 0.0;
    double x = isfinite(input) ? input : 0.0;
    if (!line->profile.enabled) return x;

    double d1 = line->profile.primary_delay_ms * 0.001 * line->sample_rate_hz;
    double d2 = line->profile.secondary_delay_ms * 0.001 * line->sample_rate_hz;
    double tap1 = pra_echo_read_hermite(line, d1);
    double tap2 = pra_echo_read_hermite(line, d2);

    double fc = clamp_d(line->profile.high_damping_cutoff_hz, 400.0, line->sample_rate_hz * 0.42);
    double a = exp(-2.0 * M_PI * fc / line->sample_rate_hz);
    double fb_raw = x + clamp_d(line->profile.feedback, 0.0, 0.72) * (0.65 * tap1 + 0.35 * tap2);
    line->lp_state = (1.0 - a) * fb_raw + a * line->lp_state;
    if (!isfinite(line->lp_state) || fabs(line->lp_state) < 1.0e-24) line->lp_state = 0.0;

    line->buffer[line->write_index] = (float)clamp_d(line->lp_state, -2.0, 2.0);
    line->write_index = (line->write_index + 1u) & (PRA_ECHO_MAX_DELAY_SAMPLES - 1u);

    double wet = tap1 * line->profile.primary_gain + tap2 * line->profile.secondary_gain;
    return clamp_d(x + wet, -2.0, 2.0);
}

void pra_echo_process_block(pra_echo_delay_line_t *line, const float *in,
                            float *out, size_t frames) {
    if (!line || !in || !out || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        out[n] = (float)pra_echo_process_sample(line, (double)in[n]);
    }
}
