/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Audio Ring Buffer, Resampler & Speech Prosody Kernel (C11 Header)
 */

#ifndef PRA_AUDIO_BUFFER_AND_PROSODY_KERNEL_H
#define PRA_AUDIO_BUFFER_AND_PROSODY_KERNEL_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_RING_CAPACITY_FRAMES    4096u /* Strictly power of two */
#define PRA_FORMANT_COUNT           4u
#define PRA_TTS_QUEUE_CAPACITY      32u
#define PRA_TTS_IPADOS_STAGGER_MS   180.0

typedef enum pra_vowel_id {
    PRA_VOWEL_A = 0,
    PRA_VOWEL_E = 1,
    PRA_VOWEL_I = 2,
    PRA_VOWEL_O = 3,
    PRA_VOWEL_U = 4
} pra_vowel_id_t;

typedef struct pra_spsc_stereo_ring {
    uint32_t write_idx;
    uint32_t read_idx;
    uint64_t underrun_count;
    uint64_t overrun_count;
    float left[PRA_RING_CAPACITY_FRAMES];
    float right[PRA_RING_CAPACITY_FRAMES];
} pra_spsc_stereo_ring_t;

typedef struct pra_formant_resonator {
    double a1;
    double a2;
    double b0;
    double y1;
    double y2;
} pra_formant_resonator_t;

typedef struct pra_vowel_formant_spec {
    double freq_hz[PRA_FORMANT_COUNT];
    double bandwidth_hz[PRA_FORMANT_COUNT];
    double gain[PRA_FORMANT_COUNT];
} pra_vowel_formant_spec_t;

typedef struct pra_formant_bank {
    double sample_rate_hz;
    pra_formant_resonator_t filters[PRA_FORMANT_COUNT];
} pra_formant_bank_t;

typedef struct pra_tts_utterance {
    uint64_t text_hash;
    uint32_t priority;
    double scheduled_ms;
    double duration_est_ms;
    uint8_t interrupt_current;
} pra_tts_utterance_t;

typedef struct pra_tts_scheduler {
    uint8_t ipados_safe_mode;
    double last_dispatch_ms;
    double min_stagger_ms;
    uint64_t last_spoken_hash;
    double last_spoken_ms;
    double dedup_window_ms;
    uint32_t queue_len;
    pra_tts_utterance_t queue[PRA_TTS_QUEUE_CAPACITY];
} pra_tts_scheduler_t;

/* SPSC Stereo Ring Buffer */
void pra_ring_init(pra_spsc_stereo_ring_t *ring);
uint32_t pra_ring_available_read(const pra_spsc_stereo_ring_t *ring);
uint32_t pra_ring_available_write(const pra_spsc_stereo_ring_t *ring);
uint32_t pra_ring_push(pra_spsc_stereo_ring_t *ring, const float *left,
                       const float *right, uint32_t frames);
uint32_t pra_ring_pop(pra_spsc_stereo_ring_t *ring, float *left,
                      float *right, uint32_t frames);

/* Windowed-Sinc & Hermite Sample-Rate Converter */
double pra_resampler_blackman_sinc(double x, int half_taps);
size_t pra_resampler_convert_mono(const float *in, size_t in_frames,
                                  double in_rate_hz, float *out,
                                  size_t max_out_frames, double out_rate_hz);

/* Parallel 4-Formant Vocal Tract Bank */
void pra_formant_get_vowel(pra_vowel_id_t vowel, pra_vowel_formant_spec_t *out);
void pra_formant_bank_init(pra_formant_bank_t *bank, double sample_rate_hz,
                           pra_vowel_id_t vowel);
double pra_formant_bank_tick(pra_formant_bank_t *bank, double glottal_excitation);

/* Prosody & iPadOS AVSpeechSynthesizer Stagger / Deduplication Scheduler */
uint64_t pra_tts_fnv1a_hash(const char *utf8_text);
void pra_tts_scheduler_init(pra_tts_scheduler_t *sched, uint8_t ipados_safe_mode);
int pra_tts_enqueue(pra_tts_scheduler_t *sched, const char *utf8_text,
                    uint32_t priority, uint8_t interrupt_current, double now_ms);
int pra_tts_poll_next(pra_tts_scheduler_t *sched, double now_ms,
                      pra_tts_utterance_t *out_utterance);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AUDIO_BUFFER_AND_PROSODY_KERNEL_H */
