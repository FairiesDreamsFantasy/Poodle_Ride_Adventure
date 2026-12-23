/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Kernel (C11 Implementation)
 */

#include "acoustic_waveguide_and_modal_kernel.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static const uint32_t kWgMask = PRA_WG_MAX_DELAY_LEN - 1u;

static double clamp_d(double x, double lo, double hi) {
    if (!isfinite(x)) return lo;
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

static uint32_t lcg_step(uint32_t *s) {
    *s = (*s) * 1664525u + 1013904223u;
    return *s;
}

void pra_wg_string_init(pra_wg_string_t *wg, double sample_rate_hz,
                        double freq_hz, double damping, double brightness) {
    if (!wg) return;
    memset(wg, 0, sizeof(*wg));
    wg->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    wg->freq_hz = clamp_d(freq_hz, 27.5, wg->sample_rate_hz * 0.25);
    wg->damping = clamp_d(damping, 0.90, 0.9995);
    wg->brightness = clamp_d(brightness, 0.05, 0.98);

    /* Account for 0.5-sample group delay of the loop averaging filter */
    double total_delay = (wg->sample_rate_hz / wg->freq_hz) - 0.5;
    total_delay = clamp_d(total_delay, 2.0, (double)(PRA_WG_MAX_DELAY_LEN - 4u));
    wg->delay_int = (uint32_t)floor(total_delay);
    double frac = total_delay - (double)wg->delay_int;
    if (frac < 0.15 && wg->delay_int > 2u) {
        wg->delay_int -= 1u;
        frac += 1.0;
    }
    /* First-order Thiran allpass coefficient: C = (1 - frac) / (1 + frac) */
    wg->allpass_coeff = clamp_d((1.0 - frac) / (1.0 + frac), -0.95, 0.95);
}

void pra_wg_string_pluck(pra_wg_string_t *wg, double amplitude,
                         double pick_position_0_to_1, uint32_t seed) {
    if (!wg) return;
    double amp = clamp_d(amplitude, 0.01, 1.0);
    double pick = clamp_d(pick_position_0_to_1, 0.08, 0.92);
    uint32_t rng = (seed != 0u) ? seed : 0x2026BEEFu;
    uint32_t n = wg->delay_int;
    uint32_t pick_delay = (uint32_t)clamp_d(pick * (double)n, 1.0, (double)(n - 1u));

    float raw[PRA_WG_MAX_DELAY_LEN];
    double mean = 0.0;
    for (uint32_t i = 0; i < n; ++i) {
        double u = ((double)(lcg_step(&rng) >> 8) * (1.0 / 8388608.0)) - 1.0;
        raw[i] = (float)(u * amp);
        mean += raw[i];
    }
    mean /= (double)(n > 0u ? n : 1u);

    /* Apply pick-position comb notch + DC removal */
    for (uint32_t i = 0; i < n; ++i) {
        double v = (double)raw[i] - mean;
        if (i >= pick_delay) {
            v -= 0.72 * ((double)raw[i - pick_delay] - mean);
        }
        uint32_t slot = (wg->write_idx + i) & kWgMask;
        wg->delay_buf[slot] = (float)clamp_d(v, -1.0, 1.0);
    }
    wg->allpass_state_x1 = 0.0;
    wg->allpass_state_y1 = 0.0;
    wg->lp_state = 0.0;
}

double pra_wg_string_tick(pra_wg_string_t *wg) {
    if (!wg) return 0.0;
    uint32_t read_idx = (wg->write_idx - wg->delay_int) & kWgMask;
    double delayed = (double)wg->delay_buf[read_idx];

    /* 1st-order low-pass dispersion/loss filter */
    double b = wg->brightness;
    double lp = wg->damping * (b * delayed + (1.0 - b) * wg->lp_state);
    wg->lp_state = delayed;

    /* Thiran 1st-order allpass fractional delay */
    double c = wg->allpass_coeff;
    double y = c * lp + wg->allpass_state_x1 - c * wg->allpass_state_y1;
    if (!isfinite(y) || fabs(y) < 1.0e-24) y = 0.0;
    wg->allpass_state_x1 = lp;
    wg->allpass_state_y1 = y;

    wg->delay_buf[wg->write_idx] = (float)clamp_d(y, -1.5, 1.5);
    wg->write_idx = (wg->write_idx + 1u) & kWgMask;
    return y;
}

void pra_wg_string_render(pra_wg_string_t *wg, float *out, size_t frames) {
    if (!wg || !out || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        out[n] = (float)clamp_d(pra_wg_string_tick(wg), -1.0, 1.0);
    }
}

double pra_kl_reflection_from_areas(double area_left, double area_right) {
    double a1 = clamp_d(area_left, 1.0e-6, 100.0);
    double a2 = clamp_d(area_right, 1.0e-6, 100.0);
    return clamp_d((a1 - a2) / (a1 + a2), -0.995, 0.995);
}

void pra_kl_tube_init(pra_kl_tube_t *tube, const double *areas,
                      uint32_t section_count, double lip_refl, double glottis_refl) {
    if (!tube) return;
    memset(tube, 0, sizeof(*tube));
    uint32_t n = (section_count >= 2u && section_count <= PRA_KL_MAX_SECTIONS) ? section_count : 4u;
    tube->section_count = n;
    tube->lip_reflection = clamp_d(lip_refl, -0.98, 0.98);
    tube->glottis_reflection = clamp_d(glottis_refl, -0.98, 0.98);
    for (uint32_t i = 0; i + 1u < n; ++i) {
        double a0 = areas ? areas[i] : 1.0;
        double a1 = areas ? areas[i + 1u] : 1.0;
        tube->reflection_k[i] = pra_kl_reflection_from_areas(a0, a1);
    }
}

double pra_kl_tube_tick(pra_kl_tube_t *tube, double excitation) {
    if (!tube || tube->section_count < 2u) return 0.0;
    uint32_t n = tube->section_count;
    double exc = isfinite(excitation) ? excitation : 0.0;

    double f_next[PRA_KL_MAX_SECTIONS];
    double b_next[PRA_KL_MAX_SECTIONS];
    memset(f_next, 0, sizeof(f_next));
    memset(b_next, 0, sizeof(b_next));

    /* Left boundary (glottis / mouthpiece) */
    f_next[0] = clamp_d(exc + tube->glottis_reflection * tube->backward_wave[0], -2.0, 2.0);
    /* Right boundary (lip radiation) */
    double lip_out = tube->forward_wave[n - 1u] * (1.0 + tube->lip_reflection);
    b_next[n - 1u] = clamp_d(tube->lip_reflection * tube->forward_wave[n - 1u], -2.0, 2.0);

    /* Internal Kelly-Lochbaum 2-port scattering junctions */
    for (uint32_t i = 0; i + 1u < n; ++i) {
        double k = tube->reflection_k[i];
        double f_in = tube->forward_wave[i];
        double b_in = tube->backward_wave[i + 1u];
        double w = k * (f_in - b_in);
        f_next[i + 1u] = clamp_d(f_in + w, -2.0, 2.0);
        b_next[i] = clamp_d(b_in + w, -2.0, 2.0);
    }

    for (uint32_t i = 0; i < n; ++i) {
        tube->forward_wave[i] = (fabs(f_next[i]) < 1.0e-24) ? 0.0 : f_next[i];
        tube->backward_wave[i] = (fabs(b_next[i]) < 1.0e-24) ? 0.0 : b_next[i];
    }
    return clamp_d(lip_out, -1.5, 1.5);
}

int pra_fdtd_is_cfl_stable(double courant_lambda) {
    if (!isfinite(courant_lambda) || courant_lambda <= 0.0) return 0;
    /* 2D wave equation CFL stability limit: lambda <= 1 / sqrt(2) */
    return (courant_lambda <= 0.7071067811865476) ? 1 : 0;
}

void pra_fdtd_init(pra_fdtd_membrane_t *mem, double sample_rate_hz,
                   double wave_speed_mps, double grid_spacing_m,
                   double damping_sigma) {
    if (!mem) return;
    memset(mem, 0, sizeof(*mem));
    mem->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double c = clamp_d(wave_speed_mps, 10.0, 1500.0);
    double dx = clamp_d(grid_spacing_m, 0.005, 1.0);
    double dt = 1.0 / mem->sample_rate_hz;
    double raw_lambda = (c * dt) / dx;
    /* Strictly clamp below 1/sqrt(2) to enforce mathematical CFL stability */
    mem->courant_lambda = clamp_d(raw_lambda, 0.02, 0.68);
    mem->damping_sigma = clamp_d(damping_sigma, 0.0001, 0.25);
}

void pra_fdtd_strike(pra_fdtd_membrane_t *mem, uint32_t gx, uint32_t gy,
                     double amplitude, double radius_cells) {
    if (!mem) return;
    double amp = clamp_d(amplitude, -1.0, 1.0);
    double rad = clamp_d(radius_cells, 0.75, 6.0);
    double inv_two_sig2 = 1.0 / (2.0 * rad * rad);
    for (uint32_t y = 1u; y + 1u < PRA_FDTD_GRID_DIM; ++y) {
        for (uint32_t x = 1u; x + 1u < PRA_FDTD_GRID_DIM; ++x) {
            double dx = (double)x - (double)gx;
            double dy = (double)y - (double)gy;
            double g = amp * exp(-(dx * dx + dy * dy) * inv_two_sig2);
            uint32_t idx = y * PRA_FDTD_GRID_DIM + x;
            mem->curr[idx] = clamp_d(mem->curr[idx] + g, -1.5, 1.5);
        }
    }
}

double pra_fdtd_step_and_sample(pra_fdtd_membrane_t *mem, uint32_t listen_x,
                                uint32_t listen_y) {
    if (!mem) return 0.0;
    double lam2 = mem->courant_lambda * mem->courant_lambda;
    double d = mem->damping_sigma;
    double inv_denom = 1.0 / (1.0 + d);

    for (uint32_t y = 1u; y + 1u < PRA_FDTD_GRID_DIM; ++y) {
        for (uint32_t x = 1u; x + 1u < PRA_FDTD_GRID_DIM; ++x) {
            uint32_t i = y * PRA_FDTD_GRID_DIM + x;
            double lap = mem->curr[i - 1u] + mem->curr[i + 1u]
                       + mem->curr[i - PRA_FDTD_GRID_DIM] + mem->curr[i + PRA_FDTD_GRID_DIM]
                       - 4.0 * mem->curr[i];
            double u = inv_denom * (2.0 * mem->curr[i] - (1.0 - d) * mem->prev[i] + lam2 * lap);
            if (!isfinite(u) || fabs(u) < 1.0e-24) u = 0.0;
            mem->next[i] = clamp_d(u, -2.0, 2.0);
        }
    }

    memcpy(mem->prev, mem->curr, sizeof(mem->prev));
    memcpy(mem->curr, mem->next, sizeof(mem->curr));

    uint32_t lx = (listen_x < PRA_FDTD_GRID_DIM) ? listen_x : (PRA_FDTD_GRID_DIM / 2u);
    uint32_t ly = (listen_y < PRA_FDTD_GRID_DIM) ? listen_y : (PRA_FDTD_GRID_DIM / 2u);
    return mem->curr[ly * PRA_FDTD_GRID_DIM + lx];
}
