/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file storybook_pagination_narration.c
 * @brief Deterministic C11 WCAG 2.1 contrast calculator, word-wrap paginator,
 *        and iPadOS-safe narration utterance stagger queue.
 */

#include "storybook_pagination_narration.h"
#include <math.h>
#include <string.h>

double pra_story_srgb_to_linear(uint8_t channel) {
    double s = (double)channel / 255.0;
    if (s <= 0.04045) {
        return s / 12.92;
    }
    return pow((s + 0.055) / 1.055, 2.4);
}

double pra_story_relative_luminance(PraRgb8 color) {
    double r = pra_story_srgb_to_linear(color.r);
    double g = pra_story_srgb_to_linear(color.g);
    double b = pra_story_srgb_to_linear(color.b);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

double pra_story_contrast_ratio(PraRgb8 bg, PraRgb8 fg) {
    double l1 = pra_story_relative_luminance(bg);
    double l2 = pra_story_relative_luminance(fg);
    if (l1 < l2) {
        double t = l1; l1 = l2; l2 = t;
    }
    return (l1 + 0.05) / (l2 + 0.05);
}

static int32_t story_is_night_wellness_window(int32_t hour_24, int32_t minute) {
    if (hour_24 < 0 || hour_24 > 23 || minute < 0 || minute > 59) {
        return 0;
    }
    return (hour_24 >= 16 || hour_24 < 3 || (hour_24 == 3 && minute == 0)) ? 1 : 0;
}

int32_t pra_story_resolve_theme_palette(int32_t preferred_theme,
                                        int32_t hour_24,
                                        int32_t minute,
                                        PraStoryThemePalette *out_palette) {
    if (!out_palette) {
        return PRA_STORY_ERR_INVALID_ARG;
    }
    memset(out_palette, 0, sizeof(*out_palette));

    int32_t active = preferred_theme;
    if (story_is_night_wellness_window(hour_24, minute)) {
        /* Automatic wellness Night Mode active 16:00 - 03:00 */
        active = PRA_STORY_THEME_NIGHT;
    }
    if (active != PRA_STORY_THEME_WHITE &&
        active != PRA_STORY_THEME_CREAM &&
        active != PRA_STORY_THEME_NIGHT) {
        active = PRA_STORY_THEME_CREAM;
    }

    out_palette->theme_id = active;
    if (active == PRA_STORY_THEME_WHITE) {
        out_palette->background = (PraRgb8){ 252u, 252u, 250u };
        out_palette->foreground = (PraRgb8){  24u,  24u,  28u };
        out_palette->accent     = (PraRgb8){ 138u,  90u,  43u };
    } else if (active == PRA_STORY_THEME_CREAM) {
        out_palette->background = (PraRgb8){ 247u, 239u, 222u };
        out_palette->foreground = (PraRgb8){  44u,  32u,  20u };
        out_palette->accent     = (PraRgb8){ 152u,  88u,  36u };
    } else {
        /* Warm low-blue-light Night theme */
        out_palette->background = (PraRgb8){  20u,  18u,  16u };
        out_palette->foreground = (PraRgb8){ 234u, 214u, 180u };
        out_palette->accent     = (PraRgb8){ 214u, 162u,  92u };
    }

    double cr = pra_story_contrast_ratio(out_palette->background, out_palette->foreground);
    out_palette->contrast_ratio = cr;
    out_palette->passes_wcag_aa = (cr >= 4.5) ? 1 : 0;
    out_palette->passes_wcag_aaa = (cr >= 7.0) ? 1 : 0;
    return PRA_STORY_ERR_OK;
}

int32_t pra_story_paginate_word_lengths(const uint16_t *word_lens,
                                        uint32_t word_count,
                                        uint32_t max_chars_per_line,
                                        uint32_t max_lines_per_page,
                                        double reading_wpm,
                                        PraPaginationResult *out_res) {
    if (!out_res || max_chars_per_line < 8u || max_lines_per_page == 0u) {
        return PRA_STORY_ERR_INVALID_ARG;
    }
    if (word_count > 0u && !word_lens) {
        return PRA_STORY_ERR_INVALID_ARG;
    }
    memset(out_res, 0, sizeof(*out_res));
    out_res->total_words = word_count;

    double safe_wpm = (reading_wpm > 30.0) ? reading_wpm : 155.0;
    out_res->estimated_read_sec = ((double)word_count / safe_wpm) * 60.0;

    if (word_count == 0u) {
        return PRA_STORY_ERR_OK;
    }

    uint32_t cur_page = 0u;
    uint32_t cur_line_chars = 0u;
    uint32_t cur_page_lines = 1u;
    uint32_t page_start_word = 0u;
    uint32_t total_lines = 1u;

    for (uint32_t i = 0u; i < word_count; ++i) {
        uint32_t wlen = word_lens[i];
        if (wlen > max_chars_per_line) {
            wlen = max_chars_per_line;
        }
        uint32_t needed = (cur_line_chars == 0u) ? wlen : (cur_line_chars + 1u + wlen);
        if (needed > max_chars_per_line) {
            cur_page_lines++;
            total_lines++;
            if (cur_page_lines > max_lines_per_page) {
                /* Commit page */
                if (cur_page < PRA_STORY_MAX_PAGES) {
                    out_res->pages[cur_page].start_word = page_start_word;
                    out_res->pages[cur_page].word_count = i - page_start_word;
                    out_res->pages[cur_page].line_count = max_lines_per_page;
                    cur_page++;
                }
                page_start_word = i;
                cur_page_lines = 1u;
            }
            cur_line_chars = wlen;
        } else {
            cur_line_chars = needed;
        }
    }

    /* Commit final page */
    if (cur_page < PRA_STORY_MAX_PAGES && page_start_word < word_count) {
        out_res->pages[cur_page].start_word = page_start_word;
        out_res->pages[cur_page].word_count = word_count - page_start_word;
        out_res->pages[cur_page].line_count = cur_page_lines;
        cur_page++;
    }

    /* Widow-line smoothing: if final page has 1 lone line & prev page has >= 4 lines, rebalance 1 word */
    if (cur_page >= 2u) {
        PraPageSpan *last = &out_res->pages[cur_page - 1u];
        PraPageSpan *prev = &out_res->pages[cur_page - 2u];
        if (last->line_count == 1u && last->word_count == 1u && prev->word_count > 4u) {
            prev->word_count -= 1u;
            last->start_word -= 1u;
            last->word_count += 1u;
        }
    }

    out_res->page_count = cur_page;
    out_res->total_lines = total_lines;
    return PRA_STORY_ERR_OK;
}

int32_t pra_story_narr_init(PraNarrationQueue *q, double min_stagger_ms) {
    if (!q) return PRA_STORY_ERR_INVALID_ARG;
    memset(q, 0, sizeof(*q));
    q->min_stagger_ms = (min_stagger_ms >= 0.0) ? min_stagger_ms : PRA_STORY_IPADOS_STAGGER_MS;
    q->last_dispatch_ms = -1.0e9;
    q->next_id = 1u;
    q->epoch_token = 1ULL;
    return PRA_STORY_ERR_OK;
}

int32_t pra_story_narr_enqueue(PraNarrationQueue *q,
                               uint32_t page_index,
                               uint32_t word_count,
                               double reading_wpm,
                               uint8_t high_priority,
                               double now_ms) {
    if (!q) return PRA_STORY_ERR_INVALID_ARG;
    if (q->count >= PRA_STORY_MAX_UTTERANCES) {
        return PRA_STORY_ERR_QUEUE_FULL;
    }
    double safe_wpm = (reading_wpm > 30.0) ? reading_wpm : 155.0;
    double dur_ms = ((double)word_count / safe_wpm) * 60000.0;
    if (dur_ms < 250.0) dur_ms = 250.0;

    PraNarrationItem item;
    item.utterance_id = q->next_id++;
    item.page_index = page_index;
    item.scheduled_ms = now_ms;
    item.duration_est_ms = dur_ms;
    item.word_count = word_count;
    item.high_priority = high_priority;

    if (high_priority && q->count > 0u) {
        /* Insert at front for immediate accessibility feedback */
        q->head = (q->head + PRA_STORY_MAX_UTTERANCES - 1u) % PRA_STORY_MAX_UTTERANCES;
        q->items[q->head] = item;
    } else {
        q->items[q->tail] = item;
        q->tail = (q->tail + 1u) % PRA_STORY_MAX_UTTERANCES;
    }
    q->count++;
    return PRA_STORY_ERR_OK;
}

int32_t pra_story_narr_poll_ready(PraNarrationQueue *q,
                                  double now_ms,
                                  PraNarrationItem *out_item) {
    if (!q || !out_item) return PRA_STORY_ERR_INVALID_ARG;
    if (q->count == 0u) return PRA_STORY_ERR_QUEUE_EMPTY;
    if ((now_ms - q->last_dispatch_ms) + 1.0e-6 < q->min_stagger_ms) {
        return PRA_STORY_ERR_QUEUE_EMPTY;
    }
    *out_item = q->items[q->head];
    q->head = (q->head + 1u) % PRA_STORY_MAX_UTTERANCES;
    q->count--;
    q->last_dispatch_ms = now_ms;
    return PRA_STORY_ERR_OK;
}

int32_t pra_story_narr_cancel_all(PraNarrationQueue *q) {
    if (!q) return PRA_STORY_ERR_INVALID_ARG;
    q->head = 0u;
    q->tail = 0u;
    q->count = 0u;
    q->epoch_token++;
    return PRA_STORY_ERR_OK;
}
