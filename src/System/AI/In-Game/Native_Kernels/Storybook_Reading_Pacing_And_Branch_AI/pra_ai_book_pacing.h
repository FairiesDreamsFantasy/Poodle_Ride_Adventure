/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (C11 Header)
 * Automated 16:00-03:00 Night Mode wellness theme resolver, WCAG AAA contrast
 * checker, WPM reading cadence & TTS sync estimator, prerequisite bitmask DAG
 * branch evaluator, and FNV-1a bookmark integrity verification.
 */
#ifndef PRA_AI_BOOK_PACING_H
#define PRA_AI_BOOK_PACING_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_BOOK_MAX_BRANCHES        32u
#define PRA_AI_BOOK_NIGHT_START_HOUR    16
#define PRA_AI_BOOK_NIGHT_END_HOUR      3

typedef enum {
    PRA_AI_BOOK_THEME_WHITE = 0,
    PRA_AI_BOOK_THEME_CREAM = 1,
    PRA_AI_BOOK_THEME_NIGHT = 2
} pra_ai_book_theme_t;

typedef struct {
    pra_ai_book_theme_t theme;
    uint32_t            bg_rgb;
    uint32_t            fg_rgb;
    double              contrast_ratio;
    double              blue_light_reduction_pct;
    int32_t             auto_night_enforced;
    int32_t             wcag_aaa_pass;
} pra_ai_book_theme_spec_t;

typedef struct {
    uint32_t branch_id;
    uint32_t from_page;
    uint32_t to_page;
    uint64_t required_flags;
    uint64_t forbidden_flags;
    uint64_t grant_flags;
} pra_ai_book_branch_t;

typedef struct {
    uint32_t current_page;
    uint32_t words_read;
    uint64_t story_flags;
    uint64_t bookmark_hash;
} pra_ai_book_progress_t;

typedef struct {
    double  estimated_read_sec;
    double  tts_cursor_ratio;
    int32_t page_turn_ready;
    double  recommended_line_height;
} pra_ai_book_pacing_report_t;

int32_t pra_ai_book_is_night_wellness_hour(int32_t local_hour_24);
double  pra_ai_book_relative_luminance(uint32_t rgb);
double  pra_ai_book_contrast_ratio(uint32_t fg_rgb, uint32_t bg_rgb);
pra_ai_book_theme_spec_t pra_ai_book_resolve_theme(
    pra_ai_book_theme_t user_pref,
    int32_t             local_hour_24
);
pra_ai_book_pacing_report_t pra_ai_book_estimate_pacing(
    uint32_t word_count,
    uint32_t sentence_count,
    double   wpm,
    double   elapsed_sec,
    double   font_scale
);
int32_t pra_ai_book_branch_is_unlocked(
    const pra_ai_book_branch_t *branch,
    uint32_t                    current_page,
    uint64_t                    story_flags
);
int32_t pra_ai_book_apply_branch(
    pra_ai_book_progress_t     *progress,
    const pra_ai_book_branch_t *branch
);
int32_t pra_ai_book_detect_cycle(
    const pra_ai_book_branch_t *branches,
    size_t                      count,
    uint32_t                    start_page
);
uint64_t pra_ai_book_compute_bookmark_hash(
    uint32_t current_page,
    uint32_t words_read,
    uint64_t story_flags
);
int32_t pra_ai_book_verify_bookmark(const pra_ai_book_progress_t *progress);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_BOOK_PACING_H */
