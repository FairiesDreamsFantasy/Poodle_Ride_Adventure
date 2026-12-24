/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FIR Partitioned Convolution & Image-Source IR Kernel (C11 Implementation)
 */

#include "convolution_and_fir_partitioner_kernel.h"

#include <math.h>
#include <stdlib.h>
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

double pra_fir_bessel_i0(double x) {
    double sum = 1.0;
    double term = 1.0;
    double half_x = 0.5 * x;
    for (int k = 1; k <= 25; ++k) {
        double r = half_x / (double)k;
        term *= r * r;
        sum += term;
        if (term < 1.0e-12 * sum) break;
    }
    return sum;
}

double pra_fir_kaiser_beta(double stopband_attenuation_db) {
    double a = clamp_d(stopband_attenuation_db, 10.0, 120.0);
    if (a > 50.0) return 0.1102 * (a - 8.7);
    if (a >= 21.0) return 0.5842 * pow(a - 21.0, 0.4) + 0.07886 * (a - 21.0);
    return 0.0;
}

uint32_t pra_fir_design_lowpass(float *out_coeffs, uint32_t tap_count,
                                double sample_rate_hz, double cutoff_hz,
                                double stopband_db) {
    if (!out_coeffs || tap_count == 0u) return 0u;
    uint32_t n = (tap_count > PRA_FIR_MAX_TAPS) ? PRA_FIR_MAX_TAPS : tap_count;
    if ((n & 1u) == 0u && n > 1u) n -= 1u; /* Odd length for exact integer group delay */
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double fc = clamp_d(cutoff_hz, 20.0, fs * 0.48) / fs;
    double beta = pra_fir_kaiser_beta(stopband_db);
    double inv_i0 = 1.0 / pra_fir_bessel_i0(beta);
    double half = 0.5 * (double)(n - 1u);

    double sum = 0.0;
    for (uint32_t i = 0; i < n; ++i) {
        double m = (double)i - half;
        double sinc = (fabs(m) < 1.0e-9) ? (2.0 * fc) : (sin(2.0 * M_PI * fc * m) / (M_PI * m));
        double norm = (half > 0.0) ? (m / half) : 0.0;
        double arg = 1.0 - norm * norm;
        double win = (arg > 0.0) ? (pra_fir_bessel_i0(beta * sqrt(arg)) * inv_i0) : inv_i0;
        double h = sinc * win;
        out_coeffs[i] = (float)h;
        sum += h;
    }
    if (fabs(sum) > 1.0e-9) {
        for (uint32_t i = 0; i < n; ++i) {
            out_coeffs[i] = (float)((double)out_coeffs[i] / sum);
        }
    }
    return n;
}

uint32_t pra_fir_design_bandpass(float *out_coeffs, uint32_t tap_count,
                                 double sample_rate_hz, double low_hz,
                                 double high_hz, double stopband_db) {
    if (!out_coeffs || tap_count == 0u) return 0u;
    float lp_hi[PRA_FIR_MAX_TAPS];
    float lp_lo[PRA_FIR_MAX_TAPS];
    double lo = fmin(low_hz, high_hz);
    double hi = fmax(low_hz, high_hz);
    uint32_t n = pra_fir_design_lowpass(lp_hi, tap_count, sample_rate_hz, hi, stopband_db);
    (void)pra_fir_design_lowpass(lp_lo, n, sample_rate_hz, lo, stopband_db);
    for (uint32_t i = 0; i < n; ++i) {
        out_coeffs[i] = lp_hi[i] - lp_lo[i];
    }
    return n;
}

void pra_fir_init(pra_fir_convolver_t *conv, const float *ir, uint32_t tap_count) {
    if (!conv) return;
    memset(conv, 0, sizeof(*conv));
    uint32_t n = (tap_count > PRA_FIR_MAX_TAPS) ? PRA_FIR_MAX_TAPS : tap_count;
    if (n == 0u) {
        conv->tap_count = 1u;
        conv->coeffs[0] = 1.0f;
        return;
    }
    conv->tap_count = n;
    if (ir) {
        for (uint32_t i = 0; i < n; ++i) {
            conv->coeffs[i] = isfinite(ir[i]) ? ir[i] : 0.0f;
        }
    } else {
        conv->coeffs[0] = 1.0f;
    }
}

void pra_fir_reset(pra_fir_convolver_t *conv) {
    if (!conv) return;
    memset(conv->history, 0, sizeof(conv->history));
    conv->write_idx = 0u;
}

double pra_fir_process_sample(pra_fir_convolver_t *conv, double input) {
    if (!conv || conv->tap_count == 0u) return 0.0;
    double x = isfinite(input) ? input : 0.0;
    conv->history[conv->write_idx] = (float)x;

    double acc = 0.0;
    uint32_t idx = conv->write_idx;
    for (uint32_t k = 0; k < conv->tap_count; ++k) {
        acc += (double)conv->coeffs[k] * (double)conv->history[idx];
        idx = (idx == 0u) ? (PRA_FIR_MAX_TAPS - 1u) : (idx - 1u);
    }
    conv->write_idx = (conv->write_idx + 1u) % PRA_FIR_MAX_TAPS;
    if (!isfinite(acc) || fabs(acc) < 1.0e-24) return 0.0;
    return clamp_d(acc, -2.0, 2.0);
}

void pra_fir_process_block(pra_fir_convolver_t *conv, const float *in,
                           float *out, size_t frames) {
    if (!conv || !in || !out || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        out[n] = (float)pra_fir_process_sample(conv, (double)in[n]);
    }
}

static double wall_refl(double absorption) {
    return sqrt(clamp_d(1.0 - clamp_d(absorption, 0.01, 0.99), 0.01, 0.99));
}

uint32_t pra_ism_compute_reflections(const pra_ism_room_t *room,
                                     pra_ism_point_t src, pra_ism_point_t dst,
                                     int max_order,
                                     pra_ism_tap_t *out_taps, uint32_t max_taps) {
    if (!room || !out_taps || max_taps == 0u) return 0u;
    double lx = clamp_d(room->length_m, 2.0, 120.0);
    double ly = clamp_d(room->width_m, 2.0, 120.0);
    double lz = clamp_d(room->height_m, 2.0, 40.0);
    int order = (max_order < 0) ? 0 : ((max_order > 3) ? 3 : max_order);

    double rx0 = wall_refl(room->wall_absorption[0]);
    double rx1 = wall_refl(room->wall_absorption[1]);
    double ry0 = wall_refl(room->wall_absorption[2]);
    double ry1 = wall_refl(room->wall_absorption[3]);
    double rz0 = wall_refl(room->wall_absorption[4]);
    double rz1 = wall_refl(room->wall_absorption[5]);

    uint32_t count = 0u;
    for (int nx = -order; nx <= order; ++nx) {
        for (int ny = -order; ny <= order; ++ny) {
            for (int nz = -order; nz <= order; ++nz) {
                int ord = abs(nx) + abs(ny) + abs(nz);
                if (ord > order || count >= max_taps) continue;

                double img_x = (nx & 1) ? ((double)(nx + 1) * lx - src.x) : ((double)nx * lx + src.x);
                double img_y = (ny & 1) ? ((double)(ny + 1) * ly - src.y) : ((double)ny * ly + src.y);
                double img_z = (nz & 1) ? ((double)(nz + 1) * lz - src.z) : ((double)nz * lz + src.z);

                double dx = img_x - dst.x;
                double dy = img_y - dst.y;
                double dz = img_z - dst.z;
                double dist = fmax(0.25, sqrt(dx * dx + dy * dy + dz * dz));

                int bx0 = abs(nx - (nx > 0 ? 1 : 0)) / 2 + (nx < 0 ? 1 : 0);
                int bx1 = abs(nx) - bx0;
                int by0 = abs(ny - (ny > 0 ? 1 : 0)) / 2 + (ny < 0 ? 1 : 0);
                int by1 = abs(ny) - by0;
                int bz0 = abs(nz - (nz > 0 ? 1 : 0)) / 2 + (nz < 0 ? 1 : 0);
                int bz1 = abs(nz) - bz0;

                double gain = pow(rx0, (double)bx0) * pow(rx1, (double)bx1)
                            * pow(ry0, (double)by0) * pow(ry1, (double)by1)
                            * pow(rz0, (double)bz0) * pow(rz1, (double)bz1)
                            / dist;

                out_taps[count].delay_s = dist / PRA_ISM_SPEED_OF_SOUND_MPS;
                out_taps[count].amplitude = clamp_d(gain, 0.0, 2.0);
                out_taps[count].reflection_order = (uint32_t)ord;
                ++count;
            }
        }
    }
    return count;
}

size_t pra_ism_render_ir(const pra_ism_tap_t *taps, uint32_t tap_count,
                         double sample_rate_hz, float *out_ir, size_t max_samples) {
    if (!taps || !out_ir || tap_count == 0u || max_samples == 0u) return 0u;
    memset(out_ir, 0, sizeof(float) * max_samples);
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    size_t max_written = 0u;

    for (uint32_t i = 0; i < tap_count; ++i) {
        double pos = taps[i].delay_s * fs;
        if (!isfinite(pos) || pos < 0.0) continue;
        size_t idx = (size_t)floor(pos);
        double frac = pos - (double)idx;
        if (idx < max_samples) {
            out_ir[idx] += (float)(taps[i].amplitude * (1.0 - frac));
            if (idx + 1u > max_written) max_written = idx + 1u;
        }
        if (idx + 1u < max_samples) {
            out_ir[idx + 1u] += (float)(taps[i].amplitude * frac);
            if (idx + 2u > max_written) max_written = idx + 2u;
        }
    }

    double peak = 0.0;
    for (size_t i = 0; i < max_written; ++i) {
        double a = fabs((double)out_ir[i]);
        if (a > peak) peak = a;
    }
    if (peak > 1.0) {
        double inv = 1.0 / peak;
        for (size_t i = 0; i < max_written; ++i) {
            out_ir[i] = (float)((double)out_ir[i] * inv);
        }
    }
    return max_written;
}

void pra_partition_compute_plan(uint32_t ir_length, uint32_t block_size,
                                pra_partition_plan_t *out_plan) {
    if (!out_plan) return;
    memset(out_plan, 0, sizeof(*out_plan));
    uint32_t b = (block_size >= 32u) ? block_size : 128u;
    uint32_t fft_n = 2u;
    while (fft_n < b * 2u) fft_n <<= 1u;
    uint32_t parts = (ir_length + b - 1u) / b;
    if (parts == 0u) parts = 1u;

    out_plan->ir_length = ir_length;
    out_plan->block_size = b;
    out_plan->partition_count = parts;
    out_plan->padded_fft_size = fft_n;
    /* Cost per output sample: 2 FFTs + P complex multiplications per block */
    double log2n = log((double)fft_n) / log(2.0);
    out_plan->estimated_macs_per_sample =
        ((2.0 * (double)fft_n * log2n) + (4.0 * (double)parts * (double)fft_n)) / (double)b;
}
