/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadrature Chorus, 6-Stage Phaser & Hilbert Shifter Kernel (C11 Implementation)
 */

#include "acoustic_modulation_and_chorus_kernel.h"

#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static const uint32_t kChorusMask = PRA_CHORUS_BUF_LEN - 1u;

/* Classic Olli Niemitalo 90-degree phase-difference Hilbert allpass pole pairs */
static const double kHilbertPolesI[PRA_HILBERT_AP_STAGES] = {
    0.6923878, 0.9360654322959, 0.9882295226860, 0.9987488452737
};
static const double kHilbertPolesQ[PRA_HILBERT_AP_STAGES] = {
    0.4021921162426, 0.8561710882420, 0.9722909545651, 0.9952884791278
};

static double clamp_d(double x, double lo, double hi) {
    if (!isfinite(x)) return lo;
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

static double allpass_1p_tick(pra_allpass_1p_t *ap, double x) {
    double y = ap->a * x + ap->x1 - ap->a * ap->y1;
    if (!isfinite(y) || fabs(y) < 1.0e-24) y = 0.0;
    ap->x1 = x;
    ap->y1 = y;
    return y;
}

static double read_delay_linear(const float *buf, uint32_t write_idx, double delay_samples) {
    double d = clamp_d(delay_samples, 1.0, (double)(PRA_CHORUS_BUF_LEN - 4u));
    uint32_t i0 = (uint32_t)floor(d);
    double frac = d - (double)i0;
    uint32_t idx0 = (write_idx - i0) & kChorusMask;
    uint32_t idx1 = (idx0 - 1u) & kChorusMask;
    return (double)buf[idx0] * (1.0 - frac) + (double)buf[idx1] * frac;
}

void pra_chorus_init(pra_quad_chorus_t *ch, double sample_rate_hz,
                     double lfo_rate_hz, double base_delay_ms,
                     double depth_ms, double feedback, double wet_mix) {
    if (!ch) return;
    memset(ch, 0, sizeof(*ch));
    ch->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    ch->lfo_rate_hz = clamp_d(lfo_rate_hz, 0.05, 12.0);
    ch->base_delay_ms = clamp_d(base_delay_ms, 1.5, 35.0);
    ch->depth_ms = clamp_d(depth_ms, 0.2, 18.0);
    ch->feedback = clamp_d(feedback, -0.75, 0.75);
    ch->wet_mix = clamp_d(wet_mix, 0.0, 1.0);
}

void pra_chorus_process_stereo(pra_quad_chorus_t *ch, float *left, float *right,
                               size_t frames) {
    if (!ch || !left || !right || frames == 0u) return;
    double lfo_inc = (2.0 * M_PI * ch->lfo_rate_hz) / ch->sample_rate_hz;
    double ms_to_samp = ch->sample_rate_hz * 0.001;

    for (size_t n = 0; n < frames; ++n) {
        double in_l = isfinite(left[n]) ? (double)left[n] : 0.0;
        double in_r = isfinite(right[n]) ? (double)right[n] : 0.0;

        /* 4 quadrature LFO phases: 0, 90, 180, 270 degrees */
        double s0 = sin(ch->lfo_phase);
        double s90 = cos(ch->lfo_phase);
        double d_l1 = (ch->base_delay_ms + ch->depth_ms * s0) * ms_to_samp;
        double d_l2 = (ch->base_delay_ms - ch->depth_ms * s0) * ms_to_samp;
        double d_r1 = (ch->base_delay_ms + ch->depth_ms * s90) * ms_to_samp;
        double d_r2 = (ch->base_delay_ms - ch->depth_ms * s90) * ms_to_samp;

        double wet_l = 0.5 * (read_delay_linear(ch->buf_l, ch->write_idx, d_l1)
                            + read_delay_linear(ch->buf_l, ch->write_idx, d_l2));
        double wet_r = 0.5 * (read_delay_linear(ch->buf_r, ch->write_idx, d_r1)
                            + read_delay_linear(ch->buf_r, ch->write_idx, d_r2));

        ch->buf_l[ch->write_idx] = (float)clamp_d(in_l + ch->feedback * wet_l, -2.0, 2.0);
        ch->buf_r[ch->write_idx] = (float)clamp_d(in_r + ch->feedback * wet_r, -2.0, 2.0);
        ch->write_idx = (ch->write_idx + 1u) & kChorusMask;

        double dry = 1.0 - ch->wet_mix;
        left[n] = (float)clamp_d(in_l * dry + wet_l * ch->wet_mix, -1.5, 1.5);
        right[n] = (float)clamp_d(in_r * dry + wet_r * ch->wet_mix, -1.5, 1.5);

        ch->lfo_phase += lfo_inc;
        if (ch->lfo_phase >= 2.0 * M_PI) ch->lfo_phase -= 2.0 * M_PI;
    }
}

void pra_phaser6_init(pra_phaser6_t *ph, double sample_rate_hz,
                      double lfo_rate_hz, double min_hz, double max_hz,
                      double feedback, double wet_mix) {
    if (!ph) return;
    memset(ph, 0, sizeof(*ph));
    ph->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    ph->lfo_rate_hz = clamp_d(lfo_rate_hz, 0.05, 10.0);
    ph->min_hz = clamp_d(min_hz, 80.0, 4000.0);
    ph->max_hz = clamp_d(max_hz, ph->min_hz + 50.0, ph->sample_rate_hz * 0.40);
    ph->feedback = clamp_d(feedback, -0.82, 0.82);
    ph->wet_mix = clamp_d(wet_mix, 0.0, 1.0);
}

double pra_phaser6_tick(pra_phaser6_t *ph, double input) {
    if (!ph) return 0.0;
    double x = isfinite(input) ? input : 0.0;
    double lfo = 0.5 * (1.0 + sin(ph->lfo_phase));
    double ratio = ph->max_hz / ph->min_hz;
    double fc = ph->min_hz * pow(ratio, lfo);
    double t = tan(M_PI * fc / ph->sample_rate_hz);
    double a = clamp_d((1.0 - t) / (1.0 + t), -0.995, 0.995);

    double sig = clamp_d(x + ph->feedback * ph->last_out, -2.0, 2.0);
    for (uint32_t i = 0; i < PRA_PHASER_STAGES; ++i) {
        ph->stages[i].a = a;
        sig = allpass_1p_tick(&ph->stages[i], sig);
    }
    ph->last_out = sig;

    ph->lfo_phase += (2.0 * M_PI * ph->lfo_rate_hz) / ph->sample_rate_hz;
    if (ph->lfo_phase >= 2.0 * M_PI) ph->lfo_phase -= 2.0 * M_PI;
    return clamp_d(x * (1.0 - 0.5 * ph->wet_mix) + sig * (0.5 * ph->wet_mix), -1.5, 1.5);
}

void pra_phaser6_process_mono(pra_phaser6_t *ph, float *buf, size_t frames) {
    if (!ph || !buf || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        buf[n] = (float)pra_phaser6_tick(ph, (double)buf[n]);
    }
}

void pra_hilbert_init(pra_hilbert_shifter_t *hs, double sample_rate_hz, double shift_hz) {
    if (!hs) return;
    memset(hs, 0, sizeof(*hs));
    hs->sample_rate_hz = clamp_d(sample_rate_hz, 8000.0, 192000.0);
    hs->shift_hz = clamp_d(shift_hz, -2000.0, 2000.0);
    for (uint32_t i = 0; i < PRA_HILBERT_AP_STAGES; ++i) {
        hs->branch_i[i].a = kHilbertPolesI[i];
        hs->branch_q[i].a = kHilbertPolesQ[i];
    }
}

double pra_hilbert_tick(pra_hilbert_shifter_t *hs, double input) {
    if (!hs) return 0.0;
    double x = isfinite(input) ? input : 0.0;
    double sig_i = x;
    double sig_q = x;
    for (uint32_t i = 0; i < PRA_HILBERT_AP_STAGES; ++i) {
        sig_i = allpass_1p_tick(&hs->branch_i[i], sig_i);
        sig_q = allpass_1p_tick(&hs->branch_q[i], sig_q);
    }
    /* 1-sample alignment on branch I yields exact wideband 90-degree quadrature */
    double aligned_i = hs->delay_i;
    hs->delay_i = sig_i;

    double shifted = aligned_i * cos(hs->osc_phase) - sig_q * sin(hs->osc_phase);
    hs->osc_phase += (2.0 * M_PI * hs->shift_hz) / hs->sample_rate_hz;
    if (hs->osc_phase >= 2.0 * M_PI) hs->osc_phase -= 2.0 * M_PI;
    if (hs->osc_phase < 0.0) hs->osc_phase += 2.0 * M_PI;
    return clamp_d(shifted, -1.5, 1.5);
}

void pra_hilbert_process_mono(pra_hilbert_shifter_t *hs, float *buf, size_t frames) {
    if (!hs || !buf || frames == 0u) return;
    for (size_t n = 0; n < frames; ++n) {
        buf[n] = (float)pra_hilbert_tick(hs, (double)buf[n]);
    }
}
