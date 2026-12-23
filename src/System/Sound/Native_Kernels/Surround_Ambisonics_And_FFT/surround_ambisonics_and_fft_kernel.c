/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surround Ambisonics & Radix-2 FFT Kernel (C11 Implementation)
 */

#include "surround_ambisonics_and_fft_kernel.h"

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

int pra_fft_is_power_of_two(size_t n) {
    return (n >= 2u && n <= PRA_FFT_MAX_SIZE && (n & (n - 1u)) == 0u) ? 1 : 0;
}

double pra_fft_window_coeff(pra_window_type_t type, size_t index, size_t length) {
    if (length <= 1u || index >= length) return 1.0;
    double phase = (2.0 * M_PI * (double)index) / (double)(length - 1u);
    switch (type) {
        case PRA_WIN_HANN:
            return 0.5 - 0.5 * cos(phase);
        case PRA_WIN_HAMMING:
            return 0.54 - 0.46 * cos(phase);
        case PRA_WIN_BLACKMAN_HARRIS:
            return 0.35875 - 0.48829 * cos(phase) + 0.14128 * cos(2.0 * phase)
                   - 0.01168 * cos(3.0 * phase);
        case PRA_WIN_FLAT_TOP:
            return 0.21557895 - 0.41663158 * cos(phase) + 0.277263158 * cos(2.0 * phase)
                   - 0.083578947 * cos(3.0 * phase) + 0.006947368 * cos(4.0 * phase);
        case PRA_WIN_RECTANGULAR:
        default:
            return 1.0;
    }
}

void pra_fft_apply_window(pra_window_type_t type, const float *in,
                          pra_complex_t *out, size_t n) {
    if (!in || !out || n == 0u) return;
    for (size_t i = 0; i < n; ++i) {
        double s = isfinite(in[i]) ? (double)in[i] : 0.0;
        out[i].re = s * pra_fft_window_coeff(type, i, n);
        out[i].im = 0.0;
    }
}

static int fft_core(pra_complex_t *buf, size_t n, int inverse) {
    if (!buf || !pra_fft_is_power_of_two(n)) return -1;

    /* In-place bit-reversal permutation */
    size_t j = 0u;
    for (size_t i = 1u; i < n; ++i) {
        size_t bit = n >> 1u;
        while (j & bit) {
            j ^= bit;
            bit >>= 1u;
        }
        j ^= bit;
        if (i < j) {
            pra_complex_t tmp = buf[i];
            buf[i] = buf[j];
            buf[j] = tmp;
        }
    }

    double sign = inverse ? 1.0 : -1.0;
    for (size_t len = 2u; len <= n; len <<= 1u) {
        double ang = sign * (2.0 * M_PI / (double)len);
        double wlen_re = cos(ang);
        double wlen_im = sin(ang);
        size_t half = len >> 1u;

        for (size_t i = 0u; i < n; i += len) {
            double w_re = 1.0;
            double w_im = 0.0;
            for (size_t k = 0u; k < half; ++k) {
                pra_complex_t u = buf[i + k];
                pra_complex_t v = buf[i + k + half];
                double vr = v.re * w_re - v.im * w_im;
                double vi = v.re * w_im + v.im * w_re;

                buf[i + k].re = u.re + vr;
                buf[i + k].im = u.im + vi;
                buf[i + k + half].re = u.re - vr;
                buf[i + k + half].im = u.im - vi;

                double next_re = w_re * wlen_re - w_im * wlen_im;
                double next_im = w_re * wlen_im + w_im * wlen_re;
                w_re = next_re;
                w_im = next_im;
            }
        }
    }

    if (inverse) {
        double inv_n = 1.0 / (double)n;
        for (size_t i = 0u; i < n; ++i) {
            buf[i].re *= inv_n;
            buf[i].im *= inv_n;
        }
    }
    return 0;
}

int pra_fft_forward(pra_complex_t *buf, size_t n) {
    return fft_core(buf, n, 0);
}

int pra_fft_inverse(pra_complex_t *buf, size_t n) {
    return fft_core(buf, n, 1);
}

void pra_fft_magnitude_spectrum(const pra_complex_t *fft_bins, size_t n,
                                double *out_mag) {
    if (!fft_bins || !out_mag || n < 2u) return;
    size_t half = (n >> 1u) + 1u;
    for (size_t k = 0u; k < half; ++k) {
        double m = hypot(fft_bins[k].re, fft_bins[k].im);
        out_mag[k] = isfinite(m) ? m : 0.0;
    }
}

void pra_fft_extract_features(const double *mag_bins, const double *prev_mag_bins,
                              size_t n_fft, double sample_rate_hz,
                              pra_spectral_features_t *out) {
    if (!mag_bins || !out || n_fft < 4u) return;
    memset(out, 0, sizeof(*out));
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    size_t half = (n_fft >> 1u) + 1u;
    double bin_hz = fs / (double)n_fft;

    double mag_sum = 0.0;
    double weighted_freq_sum = 0.0;
    double energy_sum = 0.0;
    double log_sum = 0.0;
    double flux_sum = 0.0;

    for (size_t k = 0u; k < half; ++k) {
        double m = (isfinite(mag_bins[k]) && mag_bins[k] > 0.0) ? mag_bins[k] : 0.0;
        double f = (double)k * bin_hz;
        mag_sum += m;
        weighted_freq_sum += f * m;
        energy_sum += m * m;
        log_sum += log(m + 1.0e-12);
        if (prev_mag_bins) {
            double prev = (isfinite(prev_mag_bins[k]) && prev_mag_bins[k] > 0.0) ? prev_mag_bins[k] : 0.0;
            double diff = m - prev;
            if (diff > 0.0) flux_sum += diff * diff;
        }
    }

    double centroid = (mag_sum > 1.0e-12) ? (weighted_freq_sum / mag_sum) : 0.0;
    double var_sum = 0.0;
    double target_energy = 0.85 * energy_sum;
    double running_energy = 0.0;
    double rolloff_hz = 0.0;
    uint8_t rolloff_found = 0u;

    for (size_t k = 0u; k < half; ++k) {
        double m = (isfinite(mag_bins[k]) && mag_bins[k] > 0.0) ? mag_bins[k] : 0.0;
        double f = (double)k * bin_hz;
        double df = f - centroid;
        var_sum += df * df * m;
        running_energy += m * m;
        if (!rolloff_found && running_energy >= target_energy) {
            rolloff_hz = f;
            rolloff_found = 1u;
        }
    }

    double arith_mean = mag_sum / (double)half;
    double geom_mean = exp(log_sum / (double)half);
    double flatness = (arith_mean > 1.0e-12) ? clamp_d(geom_mean / arith_mean, 0.0, 1.0) : 0.0;

    out->centroid_hz = centroid;
    out->spread_hz = (mag_sum > 1.0e-12) ? sqrt(var_sum / mag_sum) : 0.0;
    out->flatness_0_to_1 = flatness;
    out->rolloff_85_hz = rolloff_hz;
    out->spectral_flux = sqrt(flux_sum);
    out->total_energy = energy_sum;
}

void pra_ambi_encode_foa(double mono_sample, double azimuth_rad,
                         double elevation_rad, pra_foa_frame_t *out) {
    if (!out) return;
    double s = isfinite(mono_sample) ? mono_sample : 0.0;
    double az = isfinite(azimuth_rad) ? azimuth_rad : 0.0;
    double el = clamp_d(elevation_rad, -0.5 * M_PI, 0.5 * M_PI);
    double cos_el = cos(el);
    /* ACN/SN3D convention: W=1, Y=sin(az)*cos(el), Z=sin(el), X=cos(az)*cos(el) */
    out->w = s;
    out->y = s * sin(az) * cos_el;
    out->z = s * sin(el);
    out->x = s * cos(az) * cos_el;
}

void pra_ambi_accumulate_foa(pra_foa_frame_t *accum, const pra_foa_frame_t *src,
                             double gain) {
    if (!accum || !src) return;
    double g = clamp_d(gain, -4.0, 4.0);
    accum->w += src->w * g;
    accum->y += src->y * g;
    accum->z += src->z * g;
    accum->x += src->x * g;
}

void pra_ambi_rotate_foa(const pra_foa_frame_t *in, double yaw_rad,
                         double pitch_rad, double roll_rad,
                         pra_foa_frame_t *out) {
    if (!in || !out) return;
    /* Intrinsic Z-Y-X 3D rotation of dipole vector (x, y, z); W is invariant */
    double cy = cos(yaw_rad), sy = sin(yaw_rad);
    double cp = cos(pitch_rad), sp = sin(pitch_rad);
    double cr = cos(roll_rad), sr = sin(roll_rad);

    /* Step 1: Roll around X axis */
    double x1 = in->x;
    double y1 = in->y * cr - in->z * sr;
    double z1 = in->y * sr + in->z * cr;

    /* Step 2: Pitch around Y axis */
    double x2 = x1 * cp + z1 * sp;
    double y2 = y1;
    double z2 = -x1 * sp + z1 * cp;

    /* Step 3: Yaw around Z axis */
    out->w = in->w;
    out->x = x2 * cy - y2 * sy;
    out->y = x2 * sy + y2 * cy;
    out->z = z2;
}

void pra_ambi_layout_preset_50(pra_speaker_layout_t *out) {
    if (!out) return;
    memset(out, 0, sizeof(*out));
    out->speaker_count = 5u;
    static const double kDeg[5] = { 30.0, -30.0, 0.0, 110.0, -110.0 };
    for (uint32_t i = 0; i < 5u; ++i) {
        out->azimuth_rad[i] = kDeg[i] * (M_PI / 180.0);
        out->elevation_rad[i] = 0.0;
    }
    out->max_re_weight = 0.57735026919; /* 1 / sqrt(3) */
}

void pra_ambi_layout_preset_quad(pra_speaker_layout_t *out) {
    if (!out) return;
    memset(out, 0, sizeof(*out));
    out->speaker_count = 4u;
    static const double kDeg[4] = { 45.0, -45.0, 135.0, -135.0 };
    for (uint32_t i = 0; i < 4u; ++i) {
        out->azimuth_rad[i] = kDeg[i] * (M_PI / 180.0);
        out->elevation_rad[i] = 0.0;
    }
    out->max_re_weight = 0.70710678118;
}

void pra_ambi_layout_preset_octa(pra_speaker_layout_t *out) {
    if (!out) return;
    memset(out, 0, sizeof(*out));
    out->speaker_count = 8u;
    for (uint32_t i = 0; i < 8u; ++i) {
        out->azimuth_rad[i] = (22.5 + 45.0 * (double)i) * (M_PI / 180.0);
        out->elevation_rad[i] = 0.0;
    }
    out->max_re_weight = 0.70710678118;
}

void pra_ambi_decode_foa(const pra_foa_frame_t *frame,
                         const pra_speaker_layout_t *layout,
                         double out_speakers[PRA_AMBI_MAX_SPEAKERS]) {
    if (!frame || !layout || !out_speakers) return;
    memset(out_speakers, 0, sizeof(double) * PRA_AMBI_MAX_SPEAKERS);
    uint32_t count = layout->speaker_count;
    if (count == 0u || count > PRA_AMBI_MAX_SPEAKERS) return;

    double norm = 1.0 / (double)count;
    double w_re = clamp_d(layout->max_re_weight, 0.2, 1.0);
    for (uint32_t i = 0; i < count; ++i) {
        double az = layout->azimuth_rad[i];
        double el = layout->elevation_rad[i];
        double cos_el = cos(el);
        double dir_dot = frame->x * (cos(az) * cos_el)
                       + frame->y * (sin(az) * cos_el)
                       + frame->z * sin(el);
        out_speakers[i] = clamp_d(norm * (frame->w + 2.0 * w_re * dir_dot), -2.0, 2.0);
    }
}
