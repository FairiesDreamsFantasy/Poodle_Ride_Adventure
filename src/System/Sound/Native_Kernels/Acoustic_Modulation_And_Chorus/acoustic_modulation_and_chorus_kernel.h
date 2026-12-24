/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadrature Chorus, 6-Stage Phaser & Hilbert Shifter Kernel (C11 Header)
 */

#ifndef PRA_ACOUSTIC_MODULATION_AND_CHORUS_KERNEL_H
#define PRA_ACOUSTIC_MODULATION_AND_CHORUS_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_CHORUS_BUF_LEN      4096u
#define PRA_PHASER_STAGES       6u
#define PRA_HILBERT_AP_STAGES   4u

typedef struct pra_quad_chorus {
    double sample_rate_hz;
    double lfo_rate_hz;
    double lfo_phase;
    double base_delay_ms;
    double depth_ms;
    double feedback;
    double wet_mix;
    uint32_t write_idx;
    float buf_l[PRA_CHORUS_BUF_LEN];
    float buf_r[PRA_CHORUS_BUF_LEN];
} pra_quad_chorus_t;

typedef struct pra_allpass_1p {
    double a;
    double x1;
    double y1;
} pra_allpass_1p_t;

typedef struct pra_phaser6 {
    double sample_rate_hz;
    double lfo_rate_hz;
    double lfo_phase;
    double min_hz;
    double max_hz;
    double feedback;
    double wet_mix;
    double last_out;
    pra_allpass_1p_t stages[PRA_PHASER_STAGES];
} pra_phaser6_t;

typedef struct pra_hilbert_shifter {
    double sample_rate_hz;
    double shift_hz;
    double osc_phase;
    pra_allpass_1p_t branch_i[PRA_HILBERT_AP_STAGES];
    pra_allpass_1p_t branch_q[PRA_HILBERT_AP_STAGES];
    double delay_i;
} pra_hilbert_shifter_t;

/* Quadrature Stereo BBD Chorus / Flanger */
void pra_chorus_init(pra_quad_chorus_t *ch, double sample_rate_hz,
                     double lfo_rate_hz, double base_delay_ms,
                     double depth_ms, double feedback, double wet_mix);
void pra_chorus_process_stereo(pra_quad_chorus_t *ch, float *left, float *right,
                               size_t frames);

/* 6-Stage Allpass Phaser */
void pra_phaser6_init(pra_phaser6_t *ph, double sample_rate_hz,
                      double lfo_rate_hz, double min_hz, double max_hz,
                      double feedback, double wet_mix);
double pra_phaser6_tick(pra_phaser6_t *ph, double input);
void pra_phaser6_process_mono(pra_phaser6_t *ph, float *buf, size_t frames);

/* Hilbert Analytic Pair Single-Sideband Frequency Shifter */
void pra_hilbert_init(pra_hilbert_shifter_t *hs, double sample_rate_hz, double shift_hz);
double pra_hilbert_tick(pra_hilbert_shifter_t *hs, double input);
void pra_hilbert_process_mono(pra_hilbert_shifter_t *hs, float *buf, size_t frames);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ACOUSTIC_MODULATION_AND_CHORUS_KERNEL_H */
