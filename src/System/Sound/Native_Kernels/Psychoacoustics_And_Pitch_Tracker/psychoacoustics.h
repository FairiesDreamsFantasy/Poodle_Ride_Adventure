/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (C11 Header)
 */
#ifndef PRA_SOUND_PSYCHOACOUSTICS_AND_PITCH_TRACKER_H
#define PRA_SOUND_PSYCHOACOUSTICS_AND_PITCH_TRACKER_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BARK_BANDS 24
#define PRA_ISO226_POINTS 29
#define PRA_YIN_MAX_WINDOW 2048

typedef struct pra_pitch_estimate {
    double frequency_hz;
    double confidence;
    double aperiodicity;
    int32_t voiced;
} pra_pitch_estimate_t;

typedef struct pra_masking_profile {
    double band_power_db[PRA_BARK_BANDS];
    double threshold_db[PRA_BARK_BANDS];
    double smr_db[PRA_BARK_BANDS];
    double total_loudness_sone;
} pra_masking_profile_t;

double pra_hz_to_bark(double hz);
double pra_bark_to_hz(double bark);
double pra_hz_to_erb_rate(double hz);
double pra_erb_rate_to_hz(double erb_rate);
double pra_erb_bandwidth_hz(double hz);
double pra_hz_to_mel(double hz);
double pra_mel_to_hz(double mel);

double pra_iso226_spl_for_phon(double freq_hz, double phon);
double pra_iso226_equal_loudness_gain_db(double freq_hz, double ref_phon);
double pra_phon_to_sone(double phon);
double pra_sone_to_phon(double sone);

double pra_schroeder_spreading_db(double dz_bark);
int pra_compute_bark_masking(const double *band_energy_linear,
                             double absolute_offset_db,
                             pra_masking_profile_t *out_profile);

int pra_yin_estimate_pitch(const double *samples, size_t count, double sample_rate,
                           double min_hz, double max_hz, double threshold,
                           pra_pitch_estimate_t *out_est);

double pra_spectral_flatness_tonality(const double *mag_sq, size_t bins);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SOUND_PSYCHOACOUSTICS_AND_PITCH_TRACKER_H */
