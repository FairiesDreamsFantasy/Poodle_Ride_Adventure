/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (C11 Implementation)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Accessibility_TTS_Prosody_And_Stagger_AI
 */

#include "tts_prosody.h"

#include <ctype.h>
#include <math.h>
#include <string.h>

static double pra_tts_clamp(double v, double lo, double hi) {
    if (v < lo) {
        return lo;
    }
    if (v > hi) {
        return hi;
    }
    return v;
}

void pra_ai_tts_init(pra_ai_tts_scheduler_t *sched, pra_ai_tts_verbosity_t verbosity, double min_stagger_ms) {
    if (sched == NULL) {
        return;
    }
    memset(sched, 0, sizeof(*sched));
    sched->state = PRA_TTS_STATE_IDLE;
    sched->verbosity = verbosity;
    sched->min_stagger_ms = (min_stagger_ms >= PRA_AI_TTS_IPADOS_MIN_STAGGER_MS)
                                ? min_stagger_ms
                                : PRA_AI_TTS_IPADOS_MIN_STAGGER_MS;
}

void pra_ai_tts_compute_prosody(pra_ai_tts_mood_t mood, double user_rate_scale, pra_ai_tts_prosody_t *out_p) {
    if (out_p == NULL) {
        return;
    }
    double scale = pra_tts_clamp((user_rate_scale > 0.0) ? user_rate_scale : 1.0, 0.70, 1.40);
    double base_rate = 1.0;
    double pitch = 1.0;
    double volume = 1.0;
    double pre_ms = 0.0;
    double post_ms = 120.0;

    switch (mood) {
        case PRA_TTS_MOOD_STORYBOOK:
            base_rate = 0.92;
            pitch = 0.98;
            volume = 0.96;
            pre_ms = 80.0;
            post_ms = 220.0;
            break;
        case PRA_TTS_MOOD_NAVIGATION:
            base_rate = 1.08;
            pitch = 1.02;
            volume = 1.0;
            pre_ms = 0.0;
            post_ms = 90.0;
            break;
        case PRA_TTS_MOOD_LANDMARK:
            base_rate = 0.98;
            pitch = 1.05;
            volume = 1.0;
            pre_ms = 40.0;
            post_ms = 160.0;
            break;
        case PRA_TTS_MOOD_URGENT:
            base_rate = 1.18;
            pitch = 1.12;
            volume = 1.0;
            pre_ms = 0.0;
            post_ms = 60.0;
            break;
        case PRA_TTS_MOOD_CELEBRATION:
            base_rate = 1.04;
            pitch = 1.14;
            volume = 1.0;
            pre_ms = 50.0;
            post_ms = 180.0;
            break;
        case PRA_TTS_MOOD_NEUTRAL:
        default:
            break;
    }

    out_p->rate = pra_tts_clamp(base_rate * scale, 0.75, 1.35);
    out_p->pitch = pra_tts_clamp(pitch, 0.85, 1.20);
    out_p->volume = pra_tts_clamp(volume, 0.20, 1.00);
    out_p->pre_pause_ms = pre_ms;
    out_p->post_pause_ms = post_ms;
}

void pra_ai_tts_estimate_timing(const char *text, double rate, pra_ai_tts_timing_t *out_t) {
    if (out_t == NULL) {
        return;
    }
    memset(out_t, 0, sizeof(*out_t));
    if (text == NULL || text[0] == '\0') {
        return;
    }

    int in_word = 0;
    size_t words = 0U;
    size_t clauses = 0U;
    size_t sentences = 0U;
    double pause_ms = 0.0;

    for (const unsigned char *p = (const unsigned char *)text; *p != '\0'; ++p) {
        unsigned char c = *p;
        if (isalnum(c) || c == '\'') {
            if (!in_word) {
                words += 1U;
                in_word = 1;
            }
        } else {
            in_word = 0;
            if (c == ',') {
                clauses += 1U;
                pause_ms += 140.0;
            } else if (c == ';' || c == ':') {
                clauses += 1U;
                pause_ms += 220.0;
            } else if (c == '.' || c == '!' || c == '?') {
                sentences += 1U;
                pause_ms += 340.0;
            }
        }
    }

    double clamped_rate = pra_tts_clamp((rate > 0.0) ? rate : 1.0, 0.50, 2.00);
    double ms_per_word = (60000.0 / PRA_AI_TTS_BASE_WPM) / clamped_rate;
    double speech_ms = (double)words * ms_per_word;

    out_t->word_count = words;
    out_t->clause_breaks = clauses;
    out_t->sentence_breaks = sentences;
    out_t->speech_ms = speech_ms;
    out_t->pause_ms = pause_ms / sqrt(clamped_rate);
    out_t->total_ms = out_t->speech_ms + out_t->pause_ms;
}

int pra_ai_tts_passes_verbosity(pra_ai_tts_verbosity_t verbosity, uint32_t utterance_priority) {
    switch (verbosity) {
        case PRA_TTS_VERBOSE_CONCISE:
            return (utterance_priority >= 3U) ? 1 : 0;
        case PRA_TTS_VERBOSE_BALANCED:
            return (utterance_priority >= 2U) ? 1 : 0;
        case PRA_TTS_VERBOSE_DETAILED:
        default:
            return 1;
    }
}

int pra_ai_tts_can_dispatch(const pra_ai_tts_scheduler_t *sched, double now_ms, uint8_t is_urgent) {
    if (sched == NULL) {
        return 0;
    }
    if (is_urgent != 0U) {
        return ((now_ms - sched->last_speak_ms) >= (0.5 * sched->min_stagger_ms)) ? 1 : 0;
    }
    if (sched->state == PRA_TTS_STATE_SPEAKING) {
        return 0;
    }
    if (now_ms < sched->cooldown_until_ms) {
        return 0;
    }
    if ((now_ms - sched->last_speak_ms) < sched->min_stagger_ms) {
        return 0;
    }
    return 1;
}

double pra_ai_tts_dispatch(pra_ai_tts_scheduler_t *sched, double now_ms, double estimated_ms, uint8_t is_urgent) {
    if (sched == NULL) {
        return -1.0;
    }
    if (!pra_ai_tts_can_dispatch(sched, now_ms, is_urgent)) {
        double wait_stagger = (sched->last_speak_ms + sched->min_stagger_ms) - now_ms;
        double wait_cool = sched->cooldown_until_ms - now_ms;
        double wait = (wait_stagger > wait_cool) ? wait_stagger : wait_cool;
        return (wait > 0.0) ? wait : sched->min_stagger_ms;
    }

    sched->state = PRA_TTS_STATE_SPEAKING;
    sched->last_speak_ms = now_ms;
    sched->cooldown_until_ms = now_ms + ((estimated_ms > 0.0) ? estimated_ms : 250.0) + sched->min_stagger_ms;
    sched->retry_count = 0U;
    sched->dispatched_count += 1U;
    return 0.0;
}

void pra_ai_tts_on_complete(pra_ai_tts_scheduler_t *sched, double now_ms) {
    if (sched == NULL) {
        return;
    }
    sched->state = PRA_TTS_STATE_COOLDOWN;
    sched->cooldown_until_ms = now_ms + sched->min_stagger_ms;
    sched->retry_count = 0U;
}

double pra_ai_tts_on_stall(pra_ai_tts_scheduler_t *sched, double now_ms) {
    if (sched == NULL) {
        return -1.0;
    }
    if (sched->retry_count >= PRA_AI_TTS_MAX_RETRIES) {
        sched->state = PRA_TTS_STATE_IDLE;
        sched->retry_count = 0U;
        sched->dropped_count += 1U;
        sched->cooldown_until_ms = now_ms + sched->min_stagger_ms;
        return -1.0;
    }
    uint32_t shift = sched->retry_count;
    double backoff_ms = sched->min_stagger_ms * (double)(1U << shift);
    sched->retry_count += 1U;
    sched->state = PRA_TTS_STATE_BACKOFF;
    sched->cooldown_until_ms = now_ms + backoff_ms;
    return backoff_ms;
}
