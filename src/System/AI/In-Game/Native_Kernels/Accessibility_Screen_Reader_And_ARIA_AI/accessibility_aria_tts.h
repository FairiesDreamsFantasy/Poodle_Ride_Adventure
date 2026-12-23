/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AI_ACCESSIBILITY_ARIA_TTS_H
#define PRA_AI_ACCESSIBILITY_ARIA_TTS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_ARIA_MAX_QUEUE           32u
#define PRA_AI_ARIA_RECENT_HISTORY      16u
#define PRA_AI_ARIA_IPADOS_STAGGER_MS   180.0
#define PRA_AI_ARIA_MIN_TOUCH_PX        44.0

typedef enum PraAiAriaPoliteness {
    PRA_AI_ARIA_POLITE = 0,
    PRA_AI_ARIA_ASSERTIVE = 1,
    PRA_AI_ARIA_EMERGENCY = 2
} PraAiAriaPoliteness;

typedef enum PraAiCompassSector {
    PRA_AI_COMPASS_N = 0,
    PRA_AI_COMPASS_NE = 1,
    PRA_AI_COMPASS_E = 2,
    PRA_AI_COMPASS_SE = 3,
    PRA_AI_COMPASS_S = 4,
    PRA_AI_COMPASS_SW = 5,
    PRA_AI_COMPASS_W = 6,
    PRA_AI_COMPASS_NW = 7
} PraAiCompassSector;

typedef struct PraAiAriaUtterance {
    uint64_t semantic_hash;
    uint32_t category_id;
    PraAiAriaPoliteness politeness;
    double queued_at_ms;
    double estimated_duration_ms;
    uint16_t char_count;
} PraAiAriaUtterance;

typedef struct PraAiAriaHistoryEntry {
    uint64_t semantic_hash;
    uint32_t category_id;
    double last_spoken_ms;
    bool valid;
} PraAiAriaHistoryEntry;

typedef struct PraAiAriaScheduler {
    PraAiAriaUtterance queue[PRA_AI_ARIA_MAX_QUEUE];
    uint32_t queue_len;
    PraAiAriaHistoryEntry history[PRA_AI_ARIA_RECENT_HISTORY];
    uint32_t history_cursor;
    double dedup_cooldown_ms;
    double min_stagger_ms;
    double next_allowed_speak_ms;
    uint32_t suppressed_duplicates;
} PraAiAriaScheduler;

typedef struct PraAiCompassTracker {
    PraAiCompassSector current_sector;
    double hysteresis_deg;
    bool initialized;
} PraAiCompassTracker;

typedef struct PraAiContrastAudit {
    double ratio;
    bool passes_aa_normal;
    bool passes_aa_large;
    bool passes_aaa_normal;
} PraAiContrastAudit;

uint64_t pra_ai_aria_fnv1a64(const uint8_t *bytes, size_t len);
void pra_ai_aria_sched_init(PraAiAriaScheduler *sched, double dedup_cooldown_ms, double min_stagger_ms);
bool pra_ai_aria_sched_enqueue(
    PraAiAriaScheduler *sched,
    uint64_t semantic_hash,
    uint32_t category_id,
    PraAiAriaPoliteness politeness,
    double now_ms,
    double est_duration_ms,
    uint16_t char_count
);
bool pra_ai_aria_sched_poll_next(
    PraAiAriaScheduler *sched,
    double now_ms,
    PraAiAriaUtterance *out_item
);
void pra_ai_aria_sched_cancel_all(PraAiAriaScheduler *sched);

void pra_ai_aria_compass_init(PraAiCompassTracker *tr, double hysteresis_deg);
bool pra_ai_aria_compass_update(
    PraAiCompassTracker *tr,
    double heading_deg,
    PraAiCompassSector *out_sector
);

double pra_ai_aria_estimate_speech_ms(
    uint32_t char_count,
    uint32_t comma_count,
    uint32_t sentence_stops,
    double speech_rate
);

PraAiContrastAudit pra_ai_aria_audit_contrast(
    uint8_t bg_r, uint8_t bg_g, uint8_t bg_b,
    uint8_t fg_r, uint8_t fg_g, uint8_t fg_b
);

bool pra_ai_aria_touch_target_accessible(double width_px, double height_px);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_ACCESSIBILITY_ARIA_TTS_H */
