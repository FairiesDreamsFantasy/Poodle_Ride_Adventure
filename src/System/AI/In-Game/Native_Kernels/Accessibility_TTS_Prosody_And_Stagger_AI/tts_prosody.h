/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Accessibility_TTS_Prosody_And_Stagger_AI
 */

#ifndef PRA_AI_TTS_H
#define PRA_AI_TTS_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_TTS_IPADOS_MIN_STAGGER_MS 180.0
#define PRA_AI_TTS_MAX_RETRIES           3U
#define PRA_AI_TTS_BASE_WPM              165.0

typedef enum pra_ai_tts_mood {
    PRA_TTS_MOOD_NEUTRAL       = 0,
    PRA_TTS_MOOD_STORYBOOK     = 1,
    PRA_TTS_MOOD_NAVIGATION    = 2,
    PRA_TTS_MOOD_LANDMARK      = 3,
    PRA_TTS_MOOD_URGENT        = 4,
    PRA_TTS_MOOD_CELEBRATION   = 5
} pra_ai_tts_mood_t;

typedef enum pra_ai_tts_verbosity {
    PRA_TTS_VERBOSE_CONCISE  = 0,
    PRA_TTS_VERBOSE_BALANCED = 1,
    PRA_TTS_VERBOSE_DETAILED = 2
} pra_ai_tts_verbosity_t;

typedef enum pra_ai_tts_fsm_state {
    PRA_TTS_STATE_IDLE     = 0,
    PRA_TTS_STATE_SPEAKING = 1,
    PRA_TTS_STATE_COOLDOWN = 2,
    PRA_TTS_STATE_BACKOFF  = 3
} pra_ai_tts_fsm_state_t;

typedef struct pra_ai_tts_prosody {
    double rate;
    double pitch;
    double volume;
    double pre_pause_ms;
    double post_pause_ms;
} pra_ai_tts_prosody_t;

typedef struct pra_ai_tts_timing {
    size_t word_count;
    size_t clause_breaks;
    size_t sentence_breaks;
    double speech_ms;
    double pause_ms;
    double total_ms;
} pra_ai_tts_timing_t;

typedef struct pra_ai_tts_scheduler {
    pra_ai_tts_fsm_state_t state;
    pra_ai_tts_verbosity_t verbosity;
    double                 last_speak_ms;
    double                 cooldown_until_ms;
    double                 min_stagger_ms;
    uint32_t               retry_count;
    uint32_t               dispatched_count;
    uint32_t               dropped_count;
} pra_ai_tts_scheduler_t;

void   pra_ai_tts_init(pra_ai_tts_scheduler_t *sched, pra_ai_tts_verbosity_t verbosity, double min_stagger_ms);
void   pra_ai_tts_compute_prosody(pra_ai_tts_mood_t mood, double user_rate_scale, pra_ai_tts_prosody_t *out_p);
void   pra_ai_tts_estimate_timing(const char *text, double rate, pra_ai_tts_timing_t *out_t);

int    pra_ai_tts_passes_verbosity(pra_ai_tts_verbosity_t verbosity, uint32_t utterance_priority);
int    pra_ai_tts_can_dispatch(const pra_ai_tts_scheduler_t *sched, double now_ms, uint8_t is_urgent);
double pra_ai_tts_dispatch(pra_ai_tts_scheduler_t *sched, double now_ms, double estimated_ms, uint8_t is_urgent);
void   pra_ai_tts_on_complete(pra_ai_tts_scheduler_t *sched, double now_ms);
double pra_ai_tts_on_stall(pra_ai_tts_scheduler_t *sched, double now_ms);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_TTS_H */
