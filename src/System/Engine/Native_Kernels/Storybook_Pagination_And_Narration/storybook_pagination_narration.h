/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file storybook_pagination_narration.h
 * @brief Deterministic storybook pagination, typography line wrapping, WCAG 2.1
 *        contrast audit for White/Cream/Night themes (16:00-03:00 Night Mode),
 *        and iPadOS-safe narration utterance stagger scheduler.
 */

#ifndef PRA_ENGINE_STORYBOOK_PAGINATION_NARRATION_H
#define PRA_ENGINE_STORYBOOK_PAGINATION_NARRATION_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_STORY_THEME_WHITE       0
#define PRA_STORY_THEME_CREAM       1
#define PRA_STORY_THEME_NIGHT       2

#define PRA_STORY_MAX_PAGES         128
#define PRA_STORY_MAX_UTTERANCES    32
#define PRA_STORY_IPADOS_STAGGER_MS 180.0

#define PRA_STORY_ERR_OK            0
#define PRA_STORY_ERR_INVALID_ARG   (-1)
#define PRA_STORY_ERR_OUT_OF_RANGE  (-2)
#define PRA_STORY_ERR_QUEUE_FULL    (-3)
#define PRA_STORY_ERR_QUEUE_EMPTY   (-4)

typedef struct PraRgb8 {
    uint8_t r;
    uint8_t g;
    uint8_t b;
} PraRgb8;

typedef struct PraStoryThemePalette {
    int32_t theme_id;
    PraRgb8 background;
    PraRgb8 foreground;
    PraRgb8 accent;
    double  contrast_ratio;
    int32_t passes_wcag_aa;
    int32_t passes_wcag_aaa;
} PraStoryThemePalette;

typedef struct PraPageSpan {
    uint32_t start_word;
    uint32_t word_count;
    uint32_t line_count;
} PraPageSpan;

typedef struct PraPaginationResult {
    uint32_t    total_words;
    uint32_t    total_lines;
    uint32_t    page_count;
    double      estimated_read_sec;
    PraPageSpan pages[PRA_STORY_MAX_PAGES];
} PraPaginationResult;

typedef struct PraNarrationItem {
    uint32_t utterance_id;
    uint32_t page_index;
    double   scheduled_ms;
    double   duration_est_ms;
    uint32_t word_count;
    uint8_t  high_priority;
} PraNarrationItem;

typedef struct PraNarrationQueue {
    PraNarrationItem items[PRA_STORY_MAX_UTTERANCES];
    uint32_t         head;
    uint32_t         tail;
    uint32_t         count;
    uint32_t         next_id;
    double           min_stagger_ms;
    double           last_dispatch_ms;
    uint64_t         epoch_token;
} PraNarrationQueue;

double  pra_story_srgb_to_linear(uint8_t channel);
double  pra_story_relative_luminance(PraRgb8 color);
double  pra_story_contrast_ratio(PraRgb8 bg, PraRgb8 fg);

int32_t pra_story_resolve_theme_palette(int32_t preferred_theme,
                                        int32_t hour_24,
                                        int32_t minute,
                                        PraStoryThemePalette *out_palette);

int32_t pra_story_paginate_word_lengths(const uint16_t *word_lens,
                                        uint32_t word_count,
                                        uint32_t max_chars_per_line,
                                        uint32_t max_lines_per_page,
                                        double reading_wpm,
                                        PraPaginationResult *out_res);

int32_t pra_story_narr_init(PraNarrationQueue *q, double min_stagger_ms);
int32_t pra_story_narr_enqueue(PraNarrationQueue *q,
                               uint32_t page_index,
                               uint32_t word_count,
                               double reading_wpm,
                               uint8_t high_priority,
                               double now_ms);
int32_t pra_story_narr_poll_ready(PraNarrationQueue *q,
                                  double now_ms,
                                  PraNarrationItem *out_item);
int32_t pra_story_narr_cancel_all(PraNarrationQueue *q);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_STORYBOOK_PAGINATION_NARRATION_H */
