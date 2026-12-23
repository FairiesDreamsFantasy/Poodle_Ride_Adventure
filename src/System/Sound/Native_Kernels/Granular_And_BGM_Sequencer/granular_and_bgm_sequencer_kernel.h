/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Granular Texture & Musical BGM Sequencer Kernel (C11 Header)
 */

#ifndef PRA_GRANULAR_AND_BGM_SEQUENCER_KERNEL_H
#define PRA_GRANULAR_AND_BGM_SEQUENCER_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BGM_PPQN                960u
#define PRA_BGM_MAX_EUCLIDEAN_STEPS 32u
#define PRA_GRAIN_MAX_VOICES        16u

typedef enum pra_music_scale {
    PRA_SCALE_MAJOR = 0,
    PRA_SCALE_NATURAL_MINOR = 1,
    PRA_SCALE_DORIAN = 2,
    PRA_SCALE_MIXOLYDIAN = 3,
    PRA_SCALE_PENTATONIC_MAJOR = 4,
    PRA_SCALE_LYDIAN = 5
} pra_music_scale_t;

typedef struct pra_bgm_transport {
    double sample_rate_hz;
    double bpm;
    double target_bpm;
    double bpm_slew_per_sec;
    double swing_ratio; /* 0.50 = straight, 0.66 = triplet swing */
    uint32_t beats_per_bar;
    double tick_accumulator;
    uint64_t total_ticks;
    uint32_t current_bar;
    uint32_t current_beat;
    uint32_t current_step16;
} pra_bgm_transport_t;

typedef struct pra_grain_voice {
    uint8_t active;
    double read_pos;
    double read_rate;
    uint32_t age_samples;
    uint32_t length_samples;
    double gain_left;
    double gain_right;
} pra_grain_voice_t;

typedef struct pra_granular_cloud {
    double sample_rate_hz;
    double spawn_rate_hz;
    double grain_duration_s;
    double pitch_ratio;
    double pitch_jitter;
    double pan_spread;
    double spawn_phase;
    uint32_t rng_state;
    pra_grain_voice_t voices[PRA_GRAIN_MAX_VOICES];
} pra_granular_cloud_t;

/* Musical BGM Transport, Scales & Bjorklund Euclidean Rhythms */
void pra_bgm_transport_init(pra_bgm_transport_t *tr, double sample_rate_hz,
                            double bpm, uint32_t beats_per_bar);
void pra_bgm_transport_set_tempo_ramp(pra_bgm_transport_t *tr, double target_bpm,
                                      double slew_bpm_per_sec);
uint32_t pra_bgm_transport_advance(pra_bgm_transport_t *tr, size_t frames);
double pra_bgm_swing_delay_seconds(double bpm, double swing_ratio, uint32_t step16);
uint32_t pra_bgm_euclidean_pattern(uint32_t pulses, uint32_t steps,
                                   uint32_t rotation,
                                   uint8_t out_pattern[PRA_BGM_MAX_EUCLIDEAN_STEPS]);
int pra_bgm_quantize_to_scale(int midi_note, int root_pc, pra_music_scale_t scale);

/* Synchronous Hann-Windowed Granular Cloud */
void pra_granular_init(pra_granular_cloud_t *cloud, double sample_rate_hz,
                       double spawn_rate_hz, double grain_duration_s, uint32_t seed);
void pra_granular_render_stereo(pra_granular_cloud_t *cloud,
                                const float *source_mono, size_t source_frames,
                                float *out_left, float *out_right, size_t frames);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GRANULAR_AND_BGM_SEQUENCER_KERNEL_H */
