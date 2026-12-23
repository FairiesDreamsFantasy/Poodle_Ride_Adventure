/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — FIR Partitioned Convolution & Image-Source IR Kernel (C11 Header)
 */

#ifndef PRA_CONVOLUTION_AND_FIR_PARTITIONER_KERNEL_H
#define PRA_CONVOLUTION_AND_FIR_PARTITIONER_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_FIR_MAX_TAPS           512u
#define PRA_ISM_MAX_REFLECTIONS    128u
#define PRA_ISM_SPEED_OF_SOUND_MPS 343.2

typedef struct pra_fir_convolver {
    uint32_t tap_count;
    uint32_t write_idx;
    float coeffs[PRA_FIR_MAX_TAPS];
    float history[PRA_FIR_MAX_TAPS];
} pra_fir_convolver_t;

typedef struct pra_ism_room {
    double length_m;
    double width_m;
    double height_m;
    double wall_absorption[6]; /* -X, +X, -Y, +Y, -Z, +Z in [0.01, 0.99] */
} pra_ism_room_t;

typedef struct pra_ism_point {
    double x;
    double y;
    double z;
} pra_ism_point_t;

typedef struct pra_ism_tap {
    double delay_s;
    double amplitude;
    uint32_t reflection_order;
} pra_ism_tap_t;

typedef struct pra_partition_plan {
    uint32_t ir_length;
    uint32_t block_size;
    uint32_t partition_count;
    uint32_t padded_fft_size;
    double estimated_macs_per_sample;
} pra_partition_plan_t;

/* Kaiser-windowed Linear-Phase FIR Design */
double pra_fir_bessel_i0(double x);
double pra_fir_kaiser_beta(double stopband_attenuation_db);
uint32_t pra_fir_design_lowpass(float *out_coeffs, uint32_t tap_count,
                                double sample_rate_hz, double cutoff_hz,
                                double stopband_db);
uint32_t pra_fir_design_bandpass(float *out_coeffs, uint32_t tap_count,
                                 double sample_rate_hz, double low_hz,
                                 double high_hz, double stopband_db);

/* Direct-Form FIR Convolution */
void pra_fir_init(pra_fir_convolver_t *conv, const float *ir, uint32_t tap_count);
void pra_fir_reset(pra_fir_convolver_t *conv);
double pra_fir_process_sample(pra_fir_convolver_t *conv, double input);
void pra_fir_process_block(pra_fir_convolver_t *conv, const float *in,
                           float *out, size_t frames);

/* Allen-Berkley 3D Image-Source Early-Reflection Synthesizer */
uint32_t pra_ism_compute_reflections(const pra_ism_room_t *room,
                                     pra_ism_point_t src, pra_ism_point_t dst,
                                     int max_order,
                                     pra_ism_tap_t *out_taps, uint32_t max_taps);
size_t pra_ism_render_ir(const pra_ism_tap_t *taps, uint32_t tap_count,
                         double sample_rate_hz, float *out_ir, size_t max_samples);

/* Uniform Partitioned Convolution Scheduler */
void pra_partition_compute_plan(uint32_t ir_length, uint32_t block_size,
                                pra_partition_plan_t *out_plan);

#ifdef __cplusplus
}
#endif

#endif /* PRA_CONVOLUTION_AND_FIR_PARTITIONER_KERNEL_H */
