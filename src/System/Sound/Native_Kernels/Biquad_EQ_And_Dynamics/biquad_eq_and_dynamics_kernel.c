/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Biquad EQ & Dynamics Kernel (C11 Implementation)
 */

#include "biquad_eq_and_dynamics_kernel.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static const double kIsoBandHz[PRA_EQ_ISO_BAND_COUNT] = {
    31.5, 63.0, 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0
};

static double clamp_d(double x, double lo, double hi) {
    if (!isfinite(x)) return lo;
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

double pra_eq_db_to_linear(double db) {
    if (!isfinite(db)) return 0.0;
    return pow(10.0, clamp_d(db, -144.0, 48.0) / 20.0);
}

double pra_eq_linear_to_db(double lin) {
    if (!isfinite(lin) || lin <= 1.0e-7) return -140.0;
    return 20.0 * log10(lin);
}

double pra_eq_sanitize_sample(double x, double ceiling) {
    double lim = clamp_d(fabs(ceiling), 0.05, 4.0);
    if (!isfinite(x) || fabs(x) < 1.0e-24) return 0.0;
    if (x > lim) return lim;
    if (x < -lim) return -lim;
    return x;
}

double pra_eq_iso_band_freq(uint32_t band_index) {
    if (band_index >= PRA_EQ_ISO_BAND_COUNT) return 1000.0;
    return kIsoBandHz[band_index];
}

void pra_biquad_design(pra_biquad_coeffs_t *out, pra_biquad_type_t type,
                       double sample_rate_hz, double freq_hz,
                       double q_or_slope, double gain_db) {
    if (!out) return;
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double f0 = clamp_d(freq_hz, 10.0, fs * 0.485);
    double q = clamp_d(q_or_slope, 0.1, 40.0);
    double gdb = clamp_d(gain_db, -36.0, 36.0);

    double w0 = 2.0 * M_PI * f0 / fs;
    double cosw = cos(w0);
    double sinw = sin(w0);
    double alpha = sinw / (2.0 * q);
    double A = pow(10.0, gdb / 40.0);

    double b0 = 1.0, b1 = 0.0, b2 = 0.0;
    double a0 = 1.0, a1 = 0.0, a2 = 0.0;

    switch (type) {
        case PRA_BQ_LOWPASS:
            b0 = (1.0 - cosw) * 0.5;
            b1 = 1.0 - cosw;
            b2 = (1.0 - cosw) * 0.5;
            a0 = 1.0 + alpha;
            a1 = -2.0 * cosw;
            a2 = 1.0 - alpha;
            break;
        case PRA_BQ_HIGHPASS:
            b0 = (1.0 + cosw) * 0.5;
            b1 = -(1.0 + cosw);
            b2 = (1.0 + cosw) * 0.5;
            a0 = 1.0 + alpha;
            a1 = -2.0 * cosw;
            a2 = 1.0 - alpha;
            break;
        case PRA_BQ_BANDPASS_SKIRT:
            b0 = sinw * 0.5;
            b1 = 0.0;
            b2 = -sinw * 0.5;
            a0 = 1.0 + alpha;
            a1 = -2.0 * cosw;
            a2 = 1.0 - alpha;
            break;
        case PRA_BQ_BANDPASS_PEAK:
            b0 = alpha;
            b1 = 0.0;
            b2 = -alpha;
            a0 = 1.0 + alpha;
            a1 = -2.0 * cosw;
            a2 = 1.0 - alpha;
            break;
        case PRA_BQ_NOTCH:
            b0 = 1.0;
            b1 = -2.0 * cosw;
            b2 = 1.0;
            a0 = 1.0 + alpha;
            a1 = -2.0 * cosw;
            a2 = 1.0 - alpha;
            break;
        case PRA_BQ_ALLPASS:
            b0 = 1.0 - alpha;
            b1 = -2.0 * cosw;
            b2 = 1.0 + alpha;
            a0 = 1.0 + alpha;
            a1 = -2.0 * cosw;
            a2 = 1.0 - alpha;
            break;
        case PRA_BQ_PEAKING:
            b0 = 1.0 + alpha * A;
            b1 = -2.0 * cosw;
            b2 = 1.0 - alpha * A;
            a0 = 1.0 + alpha / A;
            a1 = -2.0 * cosw;
            a2 = 1.0 - alpha / A;
            break;
        case PRA_BQ_LOWSHELF: {
            double s = clamp_d(q_or_slope, 0.1, 4.0);
            double beta = sinw * 0.5 * sqrt((A + 1.0 / A) * (1.0 / s - 1.0) + 2.0);
            double two_sqrt_a_beta = 2.0 * sqrt(A) * beta;
            b0 = A * ((A + 1.0) - (A - 1.0) * cosw + two_sqrt_a_beta);
            b1 = 2.0 * A * ((A - 1.0) - (A + 1.0) * cosw);
            b2 = A * ((A + 1.0) - (A - 1.0) * cosw - two_sqrt_a_beta);
            a0 = (A + 1.0) + (A - 1.0) * cosw + two_sqrt_a_beta;
            a1 = -2.0 * ((A - 1.0) + (A + 1.0) * cosw);
            a2 = (A + 1.0) + (A - 1.0) * cosw - two_sqrt_a_beta;
            break;
        }
        case PRA_BQ_HIGHSHELF: {
            double s = clamp_d(q_or_slope, 0.1, 4.0);
            double beta = sinw * 0.5 * sqrt((A + 1.0 / A) * (1.0 / s - 1.0) + 2.0);
            double two_sqrt_a_beta = 2.0 * sqrt(A) * beta;
            b0 = A * ((A + 1.0) + (A - 1.0) * cosw + two_sqrt_a_beta);
            b1 = -2.0 * A * ((A - 1.0) + (A + 1.0) * cosw);
            b2 = A * ((A + 1.0) + (A - 1.0) * cosw - two_sqrt_a_beta);
            a0 = (A + 1.0) - (A - 1.0) * cosw + two_sqrt_a_beta;
            a1 = 2.0 * ((A - 1.0) - (A + 1.0) * cosw);
            a2 = (A + 1.0) - (A - 1.0) * cosw - two_sqrt_a_beta;
            break;
        }
    }

    if (fabs(a0) < 1.0e-12 || !isfinite(a0)) {
        out->b0 = 1.0; out->b1 = 0.0; out->b2 = 0.0;
        out->a1 = 0.0; out->a2 = 0.0;
        return;
    }

    out->b0 = b0 / a0;
    out->b1 = b1 / a0;
    out->b2 = b2 / a0;
    out->a1 = a1 / a0;
    out->a2 = a2 / a0;
}

void pra_biquad_init(pra_biquad_filter_t *flt, const pra_biquad_coeffs_t *c) {
    if (!flt) return;
    if (c) {
        flt->c = *c;
    } else {
        flt->c.b0 = 1.0; flt->c.b1 = 0.0; flt->c.b2 = 0.0;
        flt->c.a1 = 0.0; flt->c.a2 = 0.0;
    }
    flt->z1 = 0.0;
    flt->z2 = 0.0;
}

void pra_biquad_reset(pra_biquad_filter_t *flt) {
    if (!flt) return;
    flt->z1 = 0.0;
    flt->z2 = 0.0;
}

double pra_biquad_process_sample(pra_biquad_filter_t *flt, double x) {
    if (!flt) return 0.0;
    double in = isfinite(x) ? x : 0.0;
    double y = flt->c.b0 * in + flt->z1;
    double z1 = flt->c.b1 * in - flt->c.a1 * y + flt->z2;
    double z2 = flt->c.b2 * in - flt->c.a2 * y;

    if (!isfinite(y) || fabs(y) < 1.0e-24) y = 0.0;
    if (!isfinite(z1) || fabs(z1) < 1.0e-24) z1 = 0.0;
    if (!isfinite(z2) || fabs(z2) < 1.0e-24) z2 = 0.0;

    flt->z1 = z1;
    flt->z2 = z2;
    return y;
}

void pra_biquad_bode(const pra_biquad_coeffs_t *c, double sample_rate_hz,
                     double freq_hz, pra_bode_point_t *out) {
    if (!c || !out) return;
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double f = clamp_d(freq_hz, 1.0, fs * 0.499);
    double w = 2.0 * M_PI * f / fs;
    double cos1 = cos(w), sin1 = sin(w);
    double cos2 = cos(2.0 * w), sin2 = sin(2.0 * w);

    double num_re = c->b0 + c->b1 * cos1 + c->b2 * cos2;
    double num_im = -(c->b1 * sin1 + c->b2 * sin2);
    double den_re = 1.0 + c->a1 * cos1 + c->a2 * cos2;
    double den_im = -(c->a1 * sin1 + c->a2 * sin2);

    double den_sq = den_re * den_re + den_im * den_im;
    if (den_sq < 1.0e-18) den_sq = 1.0e-18;

    double h_re = (num_re * den_re + num_im * den_im) / den_sq;
    double h_im = (num_im * den_re - num_re * den_im) / den_sq;
    double mag = sqrt(h_re * h_re + h_im * h_im);

    out->freq_hz = f;
    out->magnitude_linear = mag;
    out->magnitude_db = pra_eq_linear_to_db(mag);
    out->phase_rad = atan2(h_im, h_re);
}

void pra_eq10_init(pra_eq10_bank_t *bank, double sample_rate_hz) {
    if (!bank) return;
    memset(bank, 0, sizeof(*bank));
    bank->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    for (uint32_t i = 0; i < PRA_EQ_ISO_BAND_COUNT; ++i) {
        bank->band_gains_db[i] = 0.0;
        bank->band_q[i] = 1.41421356237; /* 1-octave Q */
        pra_biquad_coeffs_t c;
        pra_biquad_design(&c, PRA_BQ_PEAKING, bank->sample_rate_hz,
                          kIsoBandHz[i], bank->band_q[i], 0.0);
        pra_biquad_init(&bank->left[i], &c);
        pra_biquad_init(&bank->right[i], &c);
    }
}

void pra_eq10_set_band(pra_eq10_bank_t *bank, uint32_t band_index,
                       double gain_db, double q) {
    if (!bank || band_index >= PRA_EQ_ISO_BAND_COUNT) return;
    bank->band_gains_db[band_index] = clamp_d(gain_db, -24.0, 24.0);
    bank->band_q[band_index] = clamp_d(q, 0.25, 16.0);
    pra_biquad_type_t btype = PRA_BQ_PEAKING;
    if (band_index == 0u) btype = PRA_BQ_LOWSHELF;
    else if (band_index == PRA_EQ_ISO_BAND_COUNT - 1u) btype = PRA_BQ_HIGHSHELF;

    pra_biquad_coeffs_t c;
    pra_biquad_design(&c, btype, bank->sample_rate_hz,
                      kIsoBandHz[band_index], bank->band_q[band_index],
                      bank->band_gains_db[band_index]);
    bank->left[band_index].c = c;
    bank->right[band_index].c = c;
}

void pra_eq10_process_stereo(pra_eq10_bank_t *bank, float *left, float *right,
                             size_t frames) {
    if (!bank || !left || !right || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        double l = (double)left[n];
        double r = (double)right[n];
        for (uint32_t b = 0; b < PRA_EQ_ISO_BAND_COUNT; ++b) {
            l = pra_biquad_process_sample(&bank->left[b], l);
            r = pra_biquad_process_sample(&bank->right[b], r);
        }
        left[n] = (float)pra_eq_sanitize_sample(l, 2.0);
        right[n] = (float)pra_eq_sanitize_sample(r, 2.0);
    }
}

void pra_eq10_bode_cascade(const pra_eq10_bank_t *bank, double freq_hz,
                           pra_bode_point_t *out) {
    if (!bank || !out) return;
    double mag_total = 1.0;
    double phase_total = 0.0;
    for (uint32_t b = 0; b < PRA_EQ_ISO_BAND_COUNT; ++b) {
        pra_bode_point_t pt;
        pra_biquad_bode(&bank->left[b].c, bank->sample_rate_hz, freq_hz, &pt);
        mag_total *= pt.magnitude_linear;
        phase_total += pt.phase_rad;
    }
    out->freq_hz = freq_hz;
    out->magnitude_linear = mag_total;
    out->magnitude_db = pra_eq_linear_to_db(mag_total);
    out->phase_rad = phase_total;
}

void pra_comp_init(pra_dynamics_compressor_t *comp, double sample_rate_hz,
                   const pra_dynamics_config_t *cfg) {
    if (!comp) return;
    memset(comp, 0, sizeof(*comp));
    comp->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    if (cfg) {
        comp->cfg = *cfg;
    } else {
        comp->cfg.threshold_db = -14.0;
        comp->cfg.ratio = 4.0;
        comp->cfg.knee_width_db = 6.0;
        comp->cfg.attack_ms = 5.0;
        comp->cfg.release_ms = 85.0;
        comp->cfg.makeup_gain_db = 0.0;
        comp->cfg.ceiling_db = -0.3;
    }
    double att_s = clamp_d(comp->cfg.attack_ms, 0.1, 500.0) * 0.001;
    double rel_s = clamp_d(comp->cfg.release_ms, 5.0, 4000.0) * 0.001;
    comp->attack_coeff = exp(-1.0 / (att_s * comp->sample_rate_hz));
    comp->release_coeff = exp(-1.0 / (rel_s * comp->sample_rate_hz));
    comp->env_db = -120.0;
    comp->last_gain_reduction_db = 0.0;
}

double pra_comp_compute_gain_reduction_db(const pra_dynamics_config_t *cfg,
                                          double input_db) {
    if (!cfg || !isfinite(input_db)) return 0.0;
    double thresh = clamp_d(cfg->threshold_db, -60.0, 0.0);
    double ratio = clamp_d(cfg->ratio, 1.0, 100.0);
    double knee = clamp_d(cfg->knee_width_db, 0.0, 24.0);
    double over = input_db - thresh;

    if (knee <= 0.001) {
        if (over <= 0.0) return 0.0;
        return over * (1.0 - 1.0 / ratio);
    }

    double half_knee = 0.5 * knee;
    if (over <= -half_knee) {
        return 0.0;
    }
    if (over >= half_knee) {
        return over * (1.0 - 1.0 / ratio);
    }
    double x = over + half_knee;
    return ((1.0 - 1.0 / ratio) * x * x) / (2.0 * knee);
}

void pra_comp_process_stereo(pra_dynamics_compressor_t *comp, float *left,
                             float *right, size_t frames) {
    if (!comp || !left || !right || frames == 0u) return;
    double makeup = pra_eq_db_to_linear(comp->cfg.makeup_gain_db);
    double ceil_lin = pra_eq_db_to_linear(clamp_d(comp->cfg.ceiling_db, -12.0, 0.0));

    for (size_t n = 0; n < frames; ++n) {
        double l = isfinite(left[n]) ? (double)left[n] : 0.0;
        double r = isfinite(right[n]) ? (double)right[n] : 0.0;
        double peak = fmax(fabs(l), fabs(r));
        double level_db = pra_eq_linear_to_db(peak);

        if (level_db > comp->env_db) {
            comp->env_db = comp->attack_coeff * comp->env_db + (1.0 - comp->attack_coeff) * level_db;
        } else {
            comp->env_db = comp->release_coeff * comp->env_db + (1.0 - comp->release_coeff) * level_db;
        }

        double gr_db = pra_comp_compute_gain_reduction_db(&comp->cfg, comp->env_db);
        comp->last_gain_reduction_db = gr_db;
        double gain = pra_eq_db_to_linear(-gr_db) * makeup;

        left[n] = (float)pra_eq_sanitize_sample(l * gain, ceil_lin);
        right[n] = (float)pra_eq_sanitize_sample(r * gain, ceil_lin);
    }
}

void pra_dc_blocker_init(pra_dc_blocker_t *dc, double sample_rate_hz, double cutoff_hz) {
    if (!dc) return;
    double fs = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    double fc = clamp_d(cutoff_hz, 2.0, 80.0);
    dc->r = clamp_d(1.0 - (2.0 * M_PI * fc / fs), 0.90, 0.9999);
    dc->x1 = 0.0;
    dc->y1 = 0.0;
}

double pra_dc_blocker_process(pra_dc_blocker_t *dc, double x) {
    if (!dc) return 0.0;
    double in = isfinite(x) ? x : 0.0;
    double y = in - dc->x1 + dc->r * dc->y1;
    if (!isfinite(y) || fabs(y) < 1.0e-24) y = 0.0;
    dc->x1 = in;
    dc->y1 = y;
    return y;
}

void pra_lufs_init(pra_lufs_meter_t *meter, double sample_rate_hz) {
    if (!meter) return;
    memset(meter, 0, sizeof(*meter));
    meter->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);

    /* ITU-R BS.1770-4 Stage 1: +4 dB acoustic head high-shelf @ 1681.97 Hz */
    pra_biquad_coeffs_t shelf;
    pra_biquad_design(&shelf, PRA_BQ_HIGHSHELF, meter->sample_rate_hz, 1681.97, 0.7071, 4.0);
    pra_biquad_init(&meter->pre_shelf_l, &shelf);
    pra_biquad_init(&meter->pre_shelf_r, &shelf);

    /* ITU-R BS.1770-4 Stage 2: RLB 2nd-order high-pass @ 38.135 Hz */
    pra_biquad_coeffs_t hp;
    pra_biquad_design(&hp, PRA_BQ_HIGHPASS, meter->sample_rate_hz, 38.135, 0.5003, 0.0);
    pra_biquad_init(&meter->rlb_hp_l, &hp);
    pra_biquad_init(&meter->rlb_hp_r, &hp);
}

void pra_lufs_feed_stereo(pra_lufs_meter_t *meter, const float *left,
                          const float *right, size_t frames) {
    if (!meter || !left || !right || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        double yl = pra_biquad_process_sample(&meter->rlb_hp_l,
                        pra_biquad_process_sample(&meter->pre_shelf_l, (double)left[n]));
        double yr = pra_biquad_process_sample(&meter->rlb_hp_r,
                        pra_biquad_process_sample(&meter->pre_shelf_r, (double)right[n]));
        meter->mean_square_sum += (yl * yl + yr * yr);
        meter->frame_count += 1u;
    }
}

double pra_lufs_integrated(const pra_lufs_meter_t *meter) {
    if (!meter || meter->frame_count == 0u) return -70.0;
    double z = meter->mean_square_sum / (double)meter->frame_count;
    if (z <= 1.0e-12) return -70.0;
    return -0.691 + 10.0 * log10(z);
}
