/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Biquad EQ & Dynamics Kernel (C11 Header)
 *
 * RBJ Audio EQ Cookbook biquads (TDF-II), 10-band ISO octave parametric EQ,
 * exact complex Bode analyzer, soft-knee dynamics compressor/limiter,
 * ITU-R BS.1770-4 K-weighting LUFS loudness meter, and CoreAudio NaN guard.
 */

#ifndef PRA_BIQUAD_EQ_AND_DYNAMICS_KERNEL_H
#define PRA_BIQUAD_EQ_AND_DYNAMICS_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_EQ_ISO_BAND_COUNT 10u

typedef enum pra_biquad_type {
    PRA_BQ_LOWPASS = 0,
    PRA_BQ_HIGHPASS = 1,
    PRA_BQ_BANDPASS_SKIRT = 2,
    PRA_BQ_BANDPASS_PEAK = 3,
    PRA_BQ_NOTCH = 4,
    PRA_BQ_ALLPASS = 5,
    PRA_BQ_PEAKING = 6,
    PRA_BQ_LOWSHELF = 7,
    PRA_BQ_HIGHSHELF = 8
} pra_biquad_type_t;

typedef struct pra_biquad_coeffs {
    double b0;
    double b1;
    double b2;
    double a1;
    double a2;
} pra_biquad_coeffs_t;

typedef struct pra_biquad_filter {
    pra_biquad_coeffs_t c;
    double z1;
    double z2;
} pra_biquad_filter_t;

typedef struct pra_bode_point {
    double freq_hz;
    double magnitude_linear;
    double magnitude_db;
    double phase_rad;
} pra_bode_point_t;

typedef struct pra_eq10_bank {
    double sample_rate_hz;
    double band_gains_db[PRA_EQ_ISO_BAND_COUNT];
    double band_q[PRA_EQ_ISO_BAND_COUNT];
    pra_biquad_filter_t left[PRA_EQ_ISO_BAND_COUNT];
    pra_biquad_filter_t right[PRA_EQ_ISO_BAND_COUNT];
} pra_eq10_bank_t;

typedef struct pra_dynamics_config {
    double threshold_db;
    double ratio;
    double knee_width_db;
    double attack_ms;
    double release_ms;
    double makeup_gain_db;
    double ceiling_db;
} pra_dynamics_config_t;

typedef struct pra_dynamics_compressor {
    double sample_rate_hz;
    pra_dynamics_config_t cfg;
    double attack_coeff;
    double release_coeff;
    double env_db;
    double last_gain_reduction_db;
} pra_dynamics_compressor_t;

typedef struct pra_dc_blocker {
    double r;
    double x1;
    double y1;
} pra_dc_blocker_t;

typedef struct pra_lufs_meter {
    double sample_rate_hz;
    pra_biquad_filter_t pre_shelf_l;
    pra_biquad_filter_t pre_shelf_r;
    pra_biquad_filter_t rlb_hp_l;
    pra_biquad_filter_t rlb_hp_r;
    double mean_square_sum;
    uint64_t frame_count;
} pra_lufs_meter_t;

/* Utilities */
double pra_eq_db_to_linear(double db);
double pra_eq_linear_to_db(double lin);
double pra_eq_sanitize_sample(double x, double ceiling);
double pra_eq_iso_band_freq(uint32_t band_index);

/* RBJ Biquad design & TDF-II processing */
void pra_biquad_design(pra_biquad_coeffs_t *out, pra_biquad_type_t type,
                       double sample_rate_hz, double freq_hz,
                       double q_or_slope, double gain_db);
void pra_biquad_init(pra_biquad_filter_t *flt, const pra_biquad_coeffs_t *c);
void pra_biquad_reset(pra_biquad_filter_t *flt);
double pra_biquad_process_sample(pra_biquad_filter_t *flt, double x);
void pra_biquad_bode(const pra_biquad_coeffs_t *c, double sample_rate_hz,
                     double freq_hz, pra_bode_point_t *out);

/* 10-band ISO Octave Stereo EQ */
void pra_eq10_init(pra_eq10_bank_t *bank, double sample_rate_hz);
void pra_eq10_set_band(pra_eq10_bank_t *bank, uint32_t band_index,
                       double gain_db, double q);
void pra_eq10_process_stereo(pra_eq10_bank_t *bank, float *left, float *right,
                             size_t frames);
void pra_eq10_bode_cascade(const pra_eq10_bank_t *bank, double freq_hz,
                           pra_bode_point_t *out);

/* Soft-knee compressor & brickwall ceiling */
void pra_comp_init(pra_dynamics_compressor_t *comp, double sample_rate_hz,
                   const pra_dynamics_config_t *cfg);
double pra_comp_compute_gain_reduction_db(const pra_dynamics_config_t *cfg,
                                          double input_db);
void pra_comp_process_stereo(pra_dynamics_compressor_t *comp, float *left,
                             float *right, size_t frames);

/* DC Blocker & ITU-R BS.1770-4 K-Weighting LUFS Meter */
void pra_dc_blocker_init(pra_dc_blocker_t *dc, double sample_rate_hz, double cutoff_hz);
double pra_dc_blocker_process(pra_dc_blocker_t *dc, double x);
void pra_lufs_init(pra_lufs_meter_t *meter, double sample_rate_hz);
void pra_lufs_feed_stereo(pra_lufs_meter_t *meter, const float *left,
                          const float *right, size_t frames);
double pra_lufs_integrated(const pra_lufs_meter_t *meter);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BIQUAD_EQ_AND_DYNAMICS_KERNEL_H */
