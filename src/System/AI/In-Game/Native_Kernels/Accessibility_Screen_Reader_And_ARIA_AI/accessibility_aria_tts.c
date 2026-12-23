/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "accessibility_aria_tts.h"

#include <math.h>
#include <string.h>

static double pra_wrap360(double deg) {
    if (!isfinite(deg)) return 0.0;
    double r = fmod(deg, 360.0);
    return r < 0.0 ? r + 360.0 : r;
}

static double pra_shortest_delta(double a, double b) {
    double d = fmod(b - a + 540.0, 360.0) - 180.0;
    return d < -180.0 ? d + 360.0 : d;
}

static double pra_srgb_linear(uint8_t c) {
    double s = (double)c / 255.0;
    return s <= 0.03928 ? (s / 12.92) : pow((s + 0.055) / 1.055, 2.4);
}

uint64_t pra_ai_aria_fnv1a64(const uint8_t *bytes, size_t len) {
    uint64_t h = 14695981039346656037ull;
    if (bytes == NULL) return h;
    for (size_t i = 0u; i < len; ++i) {
        h ^= (uint64_t)bytes[i];
        h *= 1099511628211ull;
    }
    return h;
}

void pra_ai_aria_sched_init(PraAiAriaScheduler *sched, double dedup_cooldown_ms, double min_stagger_ms) {
    if (sched == NULL) return;
    memset(sched, 0, sizeof(*sched));
    sched->dedup_cooldown_ms = (isfinite(dedup_cooldown_ms) && dedup_cooldown_ms >= 0.0)
        ? dedup_cooldown_ms
        : 1800.0;
    sched->min_stagger_ms = (isfinite(min_stagger_ms) && min_stagger_ms >= PRA_AI_ARIA_IPADOS_STAGGER_MS)
        ? min_stagger_ms
        : PRA_AI_ARIA_IPADOS_STAGGER_MS;
}

static bool pra_is_duplicate_recent(const PraAiAriaScheduler *sched, uint64_t hash, double now_ms) {
    for (uint32_t i = 0u; i < PRA_AI_ARIA_RECENT_HISTORY; ++i) {
        if (sched->history[i].valid
            && sched->history[i].semantic_hash == hash
            && (now_ms - sched->history[i].last_spoken_ms) < sched->dedup_cooldown_ms) {
            return true;
        }
    }
    for (uint32_t i = 0u; i < sched->queue_len; ++i) {
        if (sched->queue[i].semantic_hash == hash) {
            return true;
        }
    }
    return false;
}

bool pra_ai_aria_sched_enqueue(
    PraAiAriaScheduler *sched,
    uint64_t semantic_hash,
    uint32_t category_id,
    PraAiAriaPoliteness politeness,
    double now_ms,
    double est_duration_ms,
    uint16_t char_count
) {
    if (sched == NULL || !isfinite(now_ms)) return false;

    if (politeness != PRA_AI_ARIA_EMERGENCY && pra_is_duplicate_recent(sched, semantic_hash, now_ms)) {
        sched->suppressed_duplicates += 1u;
        return false;
    }

    if (politeness == PRA_AI_ARIA_EMERGENCY) {
        sched->queue_len = 0u;
    }

    if (sched->queue_len >= PRA_AI_ARIA_MAX_QUEUE) {
        uint32_t drop_idx = 0u;
        for (uint32_t i = 1u; i < sched->queue_len; ++i) {
            if (sched->queue[i].politeness < sched->queue[drop_idx].politeness) {
                drop_idx = i;
            }
        }
        if (sched->queue[drop_idx].politeness > politeness) {
            return false;
        }
        for (uint32_t i = drop_idx + 1u; i < sched->queue_len; ++i) {
            sched->queue[i - 1u] = sched->queue[i];
        }
        sched->queue_len -= 1u;
    }

    PraAiAriaUtterance item;
    item.semantic_hash = semantic_hash;
    item.category_id = category_id;
    item.politeness = politeness;
    item.queued_at_ms = now_ms;
    item.estimated_duration_ms = (isfinite(est_duration_ms) && est_duration_ms > 50.0) ? est_duration_ms : 450.0;
    item.char_count = char_count;

    uint32_t pos = sched->queue_len;
    while (pos > 0u && sched->queue[pos - 1u].politeness < politeness) {
        sched->queue[pos] = sched->queue[pos - 1u];
        pos -= 1u;
    }
    sched->queue[pos] = item;
    sched->queue_len += 1u;
    return true;
}

bool pra_ai_aria_sched_poll_next(
    PraAiAriaScheduler *sched,
    double now_ms,
    PraAiAriaUtterance *out_item
) {
    if (sched == NULL || out_item == NULL || sched->queue_len == 0u || !isfinite(now_ms)) {
        return false;
    }
    if (sched->queue[0].politeness != PRA_AI_ARIA_EMERGENCY && now_ms < sched->next_allowed_speak_ms) {
        return false;
    }

    *out_item = sched->queue[0];
    for (uint32_t i = 1u; i < sched->queue_len; ++i) {
        sched->queue[i - 1u] = sched->queue[i];
    }
    sched->queue_len -= 1u;

    PraAiAriaHistoryEntry hist;
    hist.semantic_hash = out_item->semantic_hash;
    hist.category_id = out_item->category_id;
    hist.last_spoken_ms = now_ms;
    hist.valid = true;
    sched->history[sched->history_cursor] = hist;
    sched->history_cursor = (sched->history_cursor + 1u) % PRA_AI_ARIA_RECENT_HISTORY;

    sched->next_allowed_speak_ms = now_ms + sched->min_stagger_ms;
    return true;
}

void pra_ai_aria_sched_cancel_all(PraAiAriaScheduler *sched) {
    if (sched == NULL) return;
    sched->queue_len = 0u;
}

void pra_ai_aria_compass_init(PraAiCompassTracker *tr, double hysteresis_deg) {
    if (tr == NULL) return;
    tr->current_sector = PRA_AI_COMPASS_N;
    tr->hysteresis_deg = (isfinite(hysteresis_deg) && hysteresis_deg >= 0.0 && hysteresis_deg <= 15.0)
        ? hysteresis_deg
        : 4.0;
    tr->initialized = false;
}

bool pra_ai_aria_compass_update(
    PraAiCompassTracker *tr,
    double heading_deg,
    PraAiCompassSector *out_sector
) {
    if (tr == NULL || !isfinite(heading_deg)) return false;
    double deg = pra_wrap360(heading_deg);
    uint32_t raw_idx = ((uint32_t)floor((deg + 22.5) / 45.0)) & 7u;

    if (!tr->initialized) {
        tr->current_sector = (PraAiCompassSector)raw_idx;
        tr->initialized = true;
        if (out_sector) *out_sector = tr->current_sector;
        return true;
    }

    double center = (double)tr->current_sector * 45.0;
    double delta = fabs(pra_shortest_delta(center, deg));
    if (delta <= 22.5 + tr->hysteresis_deg) {
        if (out_sector) *out_sector = tr->current_sector;
        return false;
    }

    if (raw_idx != (uint32_t)tr->current_sector) {
        tr->current_sector = (PraAiCompassSector)raw_idx;
        if (out_sector) *out_sector = tr->current_sector;
        return true;
    }
    if (out_sector) *out_sector = tr->current_sector;
    return false;
}

double pra_ai_aria_estimate_speech_ms(
    uint32_t char_count,
    uint32_t comma_count,
    uint32_t sentence_stops,
    double speech_rate
) {
    double rate = (isfinite(speech_rate) && speech_rate >= 0.4 && speech_rate <= 3.0) ? speech_rate : 1.0;
    double base_ms = ((double)char_count * 62.0) / rate;
    double pauses_ms = ((double)comma_count * 160.0 + (double)sentence_stops * 320.0) / sqrt(rate);
    double total = base_ms + pauses_ms;
    return total < PRA_AI_ARIA_IPADOS_STAGGER_MS ? PRA_AI_ARIA_IPADOS_STAGGER_MS : total;
}

PraAiContrastAudit pra_ai_aria_audit_contrast(
    uint8_t bg_r, uint8_t bg_g, uint8_t bg_b,
    uint8_t fg_r, uint8_t fg_g, uint8_t fg_b
) {
    double l1 = 0.2126 * pra_srgb_linear(bg_r) + 0.7152 * pra_srgb_linear(bg_g) + 0.0722 * pra_srgb_linear(bg_b);
    double l2 = 0.2126 * pra_srgb_linear(fg_r) + 0.7152 * pra_srgb_linear(fg_g) + 0.0722 * pra_srgb_linear(fg_b);
    double hi = l1 > l2 ? l1 : l2;
    double lo = l1 > l2 ? l2 : l1;
    double ratio = (hi + 0.05) / (lo + 0.05);
    PraAiContrastAudit out;
    out.ratio = ratio;
    out.passes_aa_normal = ratio >= 4.5;
    out.passes_aa_large = ratio >= 3.0;
    out.passes_aaa_normal = ratio >= 7.0;
    return out;
}

bool pra_ai_aria_touch_target_accessible(double width_px, double height_px) {
    return isfinite(width_px) && isfinite(height_px)
        && width_px >= PRA_AI_ARIA_MIN_TOUCH_PX
        && height_px >= PRA_AI_ARIA_MIN_TOUCH_PX;
}
