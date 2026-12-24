/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Surround Ambisonics & Radix-2 FFT Kernel (C11 Header)
 *
 * Iterative radix-2 Cooley-Tukey FFT/IFFT, spectral analysis windows,
 * spectral feature extraction (centroid, flatness, rolloff, flux), and
 * 1st-order ACN/SN3D B-format Ambisonics encoding, 3D rotation, and decoding.
 */

#ifndef PRA_SURROUND_AMBISONICS_AND_FFT_KERNEL_H
#define PRA_SURROUND_AMBISONICS_AND_FFT_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_FFT_MAX_SIZE           4096u
#define PRA_AMBI_FOA_CHANNELS      4u /* ACN order: 0=W, 1=Y, 2=Z, 3=X */
#define PRA_AMBI_MAX_SPEAKERS      8u

typedef enum pra_window_type {
    PRA_WIN_RECTANGULAR = 0,
    PRA_WIN_HANN = 1,
    PRA_WIN_HAMMING = 2,
    PRA_WIN_BLACKMAN_HARRIS = 3,
    PRA_WIN_FLAT_TOP = 4
} pra_window_type_t;

typedef struct pra_complex {
    double re;
    double im;
} pra_complex_t;

typedef struct pra_spectral_features {
    double centroid_hz;
    double spread_hz;
    double flatness_0_to_1;
    double rolloff_85_hz;
    double spectral_flux;
    double total_energy;
} pra_spectral_features_t;

typedef struct pra_foa_frame {
    double w; /* Omnidirectional (ACN 0) */
    double y; /* Left-Right (ACN 1, sin(az)*cos(el)) */
    double z; /* Up-Down (ACN 2, sin(el)) */
    double x; /* Front-Back (ACN 3, cos(az)*cos(el)) */
} pra_foa_frame_t;

typedef struct pra_speaker_layout {
    uint32_t speaker_count;
    double azimuth_rad[PRA_AMBI_MAX_SPEAKERS];
    double elevation_rad[PRA_AMBI_MAX_SPEAKERS];
    double max_re_weight; /* ~0.57735 for 1st-order max-rE decoding */
} pra_speaker_layout_t;

/* Window functions */
double pra_fft_window_coeff(pra_window_type_t type, size_t index, size_t length);
void pra_fft_apply_window(pra_window_type_t type, const float *in,
                          pra_complex_t *out, size_t n);

/* Radix-2 Cooley-Tukey FFT & IFFT (n must be power of two in [2, PRA_FFT_MAX_SIZE]) */
int pra_fft_is_power_of_two(size_t n);
int pra_fft_forward(pra_complex_t *buf, size_t n);
int pra_fft_inverse(pra_complex_t *buf, size_t n);

/* Spectral feature extraction */
void pra_fft_magnitude_spectrum(const pra_complex_t *fft_bins, size_t n,
                                double *out_mag);
void pra_fft_extract_features(const double *mag_bins, const double *prev_mag_bins,
                              size_t n_fft, double sample_rate_hz,
                              pra_spectral_features_t *out);

/* 1st-order ACN/SN3D Ambisonics */
void pra_ambi_encode_foa(double mono_sample, double azimuth_rad,
                         double elevation_rad, pra_foa_frame_t *out);
void pra_ambi_accumulate_foa(pra_foa_frame_t *accum, const pra_foa_frame_t *src,
                             double gain);
void pra_ambi_rotate_foa(const pra_foa_frame_t *in, double yaw_rad,
                         double pitch_rad, double roll_rad,
                         pra_foa_frame_t *out);
void pra_ambi_layout_preset_50(pra_speaker_layout_t *out);
void pra_ambi_layout_preset_quad(pra_speaker_layout_t *out);
void pra_ambi_layout_preset_octa(pra_speaker_layout_t *out);
void pra_ambi_decode_foa(const pra_foa_frame_t *frame,
                         const pra_speaker_layout_t *layout,
                         double out_speakers[PRA_AMBI_MAX_SPEAKERS]);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SURROUND_AMBISONICS_AND_FFT_KERNEL_H */
