/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — HD Audio Mastering, True-Peak & Dither Kernel (C11 Header)
 */

#ifndef PRA_HD_AUDIO_MASTERING_AND_DITHER_KERNEL_H
#define PRA_HD_AUDIO_MASTERING_AND_DITHER_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum pra_dither_bits {
    PRA_DITHER_16BIT = 16,
    PRA_DITHER_24BIT = 24
} pra_dither_bits_t;

typedef struct pra_dither_channel {
    uint32_t rng_state;
    double err1;
    double err2;
} pra_dither_channel_t;

typedef struct pra_true_peak_meter {
    double history[4];
    double max_true_peak_linear;
} pra_true_peak_meter_t;

typedef struct pra_ms_imager {
    double sample_rate_hz;
    double stereo_width;      /* 0.0 = mono, 1.0 = original, 2.0 = wide */
    double bass_mono_hz;      /* Side high-pass cutoff for tight mono bass */
    double side_hp_a;
    double side_hp_x1;
    double side_hp_y1;
} pra_ms_imager_t;

typedef struct pra_stereo_meter {
    double sum_l2;
    double sum_r2;
    double sum_lr;
    double peak_lin;
    uint64_t frames;
} pra_stereo_meter_t;

typedef struct pra_stereo_report {
    double correlation;     /* [-1.0, +1.0] */
    double rms_db;
    double peak_db;
    double crest_factor_db;
    double balance_l_to_r;  /* [-1.0 left .. +1.0 right] */
} pra_stereo_report_t;

/* TPDF & 2nd-order noise-shaped quantizer */
void pra_dither_init(pra_dither_channel_t *ch, uint32_t seed);
int32_t pra_dither_quantize_sample(pra_dither_channel_t *ch, double sample,
                                   pra_dither_bits_t bits, uint8_t noise_shaping);
void pra_dither_encode_int16_stereo(pra_dither_channel_t *ch_l,
                                    pra_dither_channel_t *ch_r,
                                    const float *in_l, const float *in_r,
                                    int16_t *out_interleaved, size_t frames,
                                    uint8_t noise_shaping);

/* 4x Oversampled True-Peak (dBTP) Detector */
void pra_true_peak_init(pra_true_peak_meter_t *meter);
double pra_true_peak_tick(pra_true_peak_meter_t *meter, double sample);
double pra_true_peak_max_dbtp(const pra_true_peak_meter_t *meter);

/* Mid/Side Stereo Imager & Bass Mono-Maker */
void pra_ms_imager_init(pra_ms_imager_t *img, double sample_rate_hz,
                        double stereo_width, double bass_mono_hz);
void pra_ms_imager_process(pra_ms_imager_t *img, float *left, float *right,
                           size_t frames);

/* Stereo Phase Correlation & Crest Factor Meter */
void pra_stereo_meter_init(pra_stereo_meter_t *m);
void pra_stereo_meter_feed(pra_stereo_meter_t *m, const float *left,
                           const float *right, size_t frames);
void pra_stereo_meter_report(const pra_stereo_meter_t *m,
                             pra_stereo_report_t *out);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HD_AUDIO_MASTERING_AND_DITHER_KERNEL_H */
