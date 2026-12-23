/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — HD Audio Mastering, True-Peak & Dither Kernel (C11 Implementation)
 */

#include "hd_audio_mastering_and_dither_kernel.h"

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

static uint32_t xorshift32(uint32_t *s) {
    uint32_t x = *s;
    if (x == 0u) x = 0x243F6A88u;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *s = x;
    return x;
}

static double rand_tpdf(uint32_t *s) {
    /* Difference of two independent U[0,1) variables -> zero-mean TPDF in (-1, +1) */
    double u1 = (double)(xorshift32(s) >> 8) * (1.0 / 16777216.0);
    double u2 = (double)(xorshift32(s) >> 8) * (1.0 / 16777216.0);
    return u1 - u2;
}

void pra_dither_init(pra_dither_channel_t *ch, uint32_t seed) {
    if (!ch) return;
    ch->rng_state = (seed != 0u) ? seed : 0x243F6A88u;
    ch->err1 = 0.0;
    ch->err2 = 0.0;
}

int32_t pra_dither_quantize_sample(pra_dither_channel_t *ch, double sample,
                                   pra_dither_bits_t bits, uint8_t noise_shaping) {
    if (!ch) return 0;
    double s = clamp_d(sample, -1.0, 1.0);
    int32_t max_int = (bits == PRA_DITHER_24BIT) ? 8388607 : 32767;
    int32_t min_int = -max_int - 1;
    double scale = (double)max_int;

    double scaled = s * scale;
    if (noise_shaping) {
        /* 2nd-order high-frequency error feedback H(z) = 1.6*z^-1 - 0.65*z^-2 */
        scaled += 1.60 * ch->err1 - 0.65 * ch->err2;
    }

    double dithered = scaled + rand_tpdf(&ch->rng_state);
    double rounded = floor(dithered + 0.5);

    double q_err = scaled - rounded;
    if (!isfinite(q_err) || fabs(q_err) > 4.0) q_err = 0.0;
    ch->err2 = ch->err1;
    ch->err1 = q_err;

    if (rounded > (double)max_int) return max_int;
    if (rounded < (double)min_int) return min_int;
    return (int32_t)rounded;
}

void pra_dither_encode_int16_stereo(pra_dither_channel_t *ch_l,
                                    pra_dither_channel_t *ch_r,
                                    const float *in_l, const float *in_r,
                                    int16_t *out_interleaved, size_t frames,
                                    uint8_t noise_shaping) {
    if (!ch_l || !ch_r || !in_l || !in_r || !out_interleaved || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        out_interleaved[2u * n] = (int16_t)pra_dither_quantize_sample(
            ch_l, (double)in_l[n], PRA_DITHER_16BIT, noise_shaping);
        out_interleaved[2u * n + 1u] = (int16_t)pra_dither_quantize_sample(
            ch_r, (double)in_r[n], PRA_DITHER_16BIT, noise_shaping);
    }
}

void pra_true_peak_init(pra_true_peak_meter_t *meter) {
    if (!meter) return;
    memset(meter, 0, sizeof(*meter));
}

double pra_true_peak_tick(pra_true_peak_meter_t *meter, double sample) {
    if (!meter) return 0.0;
    double x = isfinite(sample) ? sample : 0.0;
    meter->history[0] = meter->history[1];
    meter->history[1] = meter->history[2];
    meter->history[2] = meter->history[3];
    meter->history[3] = x;

    /* 4x Catmull-Rom / cubic polyphase inter-sample peak interpolation */
    double xm1 = meter->history[0];
    double x0 = meter->history[1];
    double x1 = meter->history[2];
    double x2 = meter->history[3];

    double c0 = x0;
    double c1 = 0.5 * (x1 - xm1);
    double c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2;
    double c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1);

    double local_peak = fabs(x0);
    for (int sub = 1; sub <= 3; ++sub) {
        double t = 0.25 * (double)sub;
        double interp = ((c3 * t + c2) * t + c1) * t + c0;
        double a = fabs(interp);
        if (a > local_peak) local_peak = a;
    }
    if (local_peak > meter->max_true_peak_linear) {
        meter->max_true_peak_linear = local_peak;
    }
    return local_peak;
}

double pra_true_peak_max_dbtp(const pra_true_peak_meter_t *meter) {
    if (!meter || meter->max_true_peak_linear <= 1.0e-7) return -140.0;
    return 20.0 * log10(meter->max_true_peak_linear);
}

void pra_ms_imager_init(pra_ms_imager_t *img, double sample_rate_hz,
                        double stereo_width, double bass_mono_hz) {
    if (!img) return;
    memset(img, 0, sizeof(*img));
    img->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    img->stereo_width = clamp_d(stereo_width, 0.0, 2.0);
    img->bass_mono_hz = clamp_d(bass_mono_hz, 20.0, 400.0);
    double rc = 1.0 / (2.0 * M_PI * img->bass_mono_hz);
    double dt = 1.0 / img->sample_rate_hz;
    img->side_hp_a = rc / (rc + dt);
}

void pra_ms_imager_process(pra_ms_imager_t *img, float *left, float *right,
                           size_t frames) {
    if (!img || !left || !right || frames == 0u) return;
    const double inv_sqrt2 = 0.7071067811865476;
    for (size_t n = 0; n < frames; ++n) {
        double l = isfinite(left[n]) ? (double)left[n] : 0.0;
        double r = isfinite(right[n]) ? (double)right[n] : 0.0;
        double mid = (l + r) * inv_sqrt2;
        double side_raw = (l - r) * inv_sqrt2;

        /* 1st-order high-pass on Side channel -> phase-coherent mono bass */
        double side_hp = img->side_hp_a * (img->side_hp_y1 + side_raw - img->side_hp_x1);
        if (!isfinite(side_hp) || fabs(side_hp) < 1.0e-24) side_hp = 0.0;
        img->side_hp_x1 = side_raw;
        img->side_hp_y1 = side_hp;

        double side = side_hp * img->stereo_width;
        left[n] = (float)clamp_d((mid + side) * inv_sqrt2, -1.5, 1.5);
        right[n] = (float)clamp_d((mid - side) * inv_sqrt2, -1.5, 1.5);
    }
}

void pra_stereo_meter_init(pra_stereo_meter_t *m) {
    if (!m) return;
    memset(m, 0, sizeof(*m));
}

void pra_stereo_meter_feed(pra_stereo_meter_t *m, const float *left,
                           const float *right, size_t frames) {
    if (!m || !left || !right || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        double l = isfinite(left[n]) ? (double)left[n] : 0.0;
        double r = isfinite(right[n]) ? (double)right[n] : 0.0;
        m->sum_l2 += l * l;
        m->sum_r2 += r * r;
        m->sum_lr += l * r;
        double p = fmax(fabs(l), fabs(r));
        if (p > m->peak_lin) m->peak_lin = p;
        m->frames += 1u;
    }
}

void pra_stereo_meter_report(const pra_stereo_meter_t *m,
                             pra_stereo_report_t *out) {
    if (!m || !out) return;
    memset(out, 0, sizeof(*out));
    if (m->frames == 0u) {
        out->rms_db = -140.0;
        out->peak_db = -140.0;
        return;
    }
    double denom = sqrt(m->sum_l2 * m->sum_r2);
    out->correlation = (denom > 1.0e-12) ? clamp_d(m->sum_lr / denom, -1.0, 1.0) : 0.0;
    double mean_sq = (m->sum_l2 + m->sum_r2) / (2.0 * (double)m->frames);
    double rms = sqrt(mean_sq);
    out->rms_db = (rms > 1.0e-7) ? (20.0 * log10(rms)) : -140.0;
    out->peak_db = (m->peak_lin > 1.0e-7) ? (20.0 * log10(m->peak_lin)) : -140.0;
    out->crest_factor_db = fmax(0.0, out->peak_db - out->rms_db);
    double total_lr = sqrt(m->sum_l2) + sqrt(m->sum_r2);
    out->balance_l_to_r = (total_lr > 1.0e-12)
        ? clamp_d((sqrt(m->sum_r2) - sqrt(m->sum_l2)) / total_lr, -1.0, 1.0)
        : 0.0;
}
