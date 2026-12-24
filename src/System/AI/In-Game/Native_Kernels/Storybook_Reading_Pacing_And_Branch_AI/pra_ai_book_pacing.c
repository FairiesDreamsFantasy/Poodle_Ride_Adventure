/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (C11)
 * Implements 16:00-03:00 Night Mode blue-light wellness scheduling, WCAG 2.1
 * relative luminance & AAA contrast calculation, WPM reading cadence, branch
 * prerequisite solver, cycle detection, and FNV-1a bookmark hashing.
 */
#include "pra_ai_book_pacing.h"
#include <math.h>

static double pra_book_linearize_channel(uint8_t c) {
    double s = (double)c / 255.0;
    if (s <= 0.03928) {
        return s / 12.92;
    }
    return pow((s + 0.055) / 1.055, 2.4);
}

static uint64_t pra_book_fnv_mix(uint64_t h, uint64_t v) {
    h ^= v;
    h *= 1099511628211ULL;
    return h;
}

int32_t pra_ai_book_is_night_wellness_hour(int32_t local_hour_24) {
    int32_t h = local_hour_24 % 24;
    if (h < 0) {
        h += 24;
    }
    /* Night Mode wellness window: strictly 16:00 through 02:59 (before 03:00) */
    return (h >= PRA_AI_BOOK_NIGHT_START_HOUR || h < PRA_AI_BOOK_NIGHT_END_HOUR) ? 1 : 0;
}

double pra_ai_book_relative_luminance(uint32_t rgb) {
    uint8_t r = (uint8_t)((rgb >> 16u) & 0xFFu);
    uint8_t g = (uint8_t)((rgb >> 8u) & 0xFFu);
    uint8_t b = (uint8_t)(rgb & 0xFFu);
    return 0.2126 * pra_book_linearize_channel(r)
         + 0.7152 * pra_book_linearize_channel(g)
         + 0.0722 * pra_book_linearize_channel(b);
}

double pra_ai_book_contrast_ratio(uint32_t fg_rgb, uint32_t bg_rgb) {
    double l1 = pra_ai_book_relative_luminance(fg_rgb);
    double l2 = pra_ai_book_relative_luminance(bg_rgb);
    double hi = (l1 > l2) ? l1 : l2;
    double lo = (l1 < l2) ? l1 : l2;
    return (hi + 0.05) / (lo + 0.05);
}

pra_ai_book_theme_spec_t pra_ai_book_resolve_theme(
    pra_ai_book_theme_t user_pref,
    int32_t             local_hour_24
) {
    pra_ai_book_theme_spec_t spec;
    int32_t night_window = pra_ai_book_is_night_wellness_hour(local_hour_24);
    pra_ai_book_theme_t active = night_window ? PRA_AI_BOOK_THEME_NIGHT : user_pref;

    spec.theme = active;
    spec.auto_night_enforced = night_window;

    switch (active) {
        case PRA_AI_BOOK_THEME_WHITE:
            spec.bg_rgb = 0xFFFFFFu;
            spec.fg_rgb = 0x1A1A1Au;
            spec.blue_light_reduction_pct = 0.0;
            break;
        case PRA_AI_BOOK_THEME_CREAM:
            spec.bg_rgb = 0xFDF6E3u;
            spec.fg_rgb = 0x2B2118u;
            spec.blue_light_reduction_pct = 24.0;
            break;
        case PRA_AI_BOOK_THEME_NIGHT:
        default:
            spec.theme = PRA_AI_BOOK_THEME_NIGHT;
            spec.bg_rgb = 0x121016u;
            spec.fg_rgb = 0xF3E6C8u;
            spec.blue_light_reduction_pct = 78.0;
            break;
    }

    spec.contrast_ratio = pra_ai_book_contrast_ratio(spec.fg_rgb, spec.bg_rgb);
    spec.wcag_aaa_pass = (spec.contrast_ratio >= 7.0) ? 1 : 0;
    return spec;
}

pra_ai_book_pacing_report_t pra_ai_book_estimate_pacing(
    uint32_t word_count,
    uint32_t sentence_count,
    double   wpm,
    double   elapsed_sec,
    double   font_scale
) {
    pra_ai_book_pacing_report_t rep;
    double safe_wpm = (wpm < 60.0) ? 60.0 : ((wpm > 400.0) ? 400.0 : wpm);
    double safe_elapsed = (elapsed_sec < 0.0) ? 0.0 : elapsed_sec;
    double safe_scale = (font_scale < 0.75) ? 0.75 : ((font_scale > 2.5) ? 2.5 : font_scale);

    /* Base word cadence + 0.35 s breathing pause per sentence boundary */
    double base_sec = ((double)word_count / safe_wpm) * 60.0 + (double)sentence_count * 0.35;
    if (base_sec < 1.0 && word_count > 0u) {
        base_sec = 1.0;
    }
    rep.estimated_read_sec = base_sec;
    if (base_sec <= 1e-6) {
        rep.tts_cursor_ratio = 1.0;
    } else {
        double r = safe_elapsed / base_sec;
        rep.tts_cursor_ratio = (r > 1.0) ? 1.0 : r;
    }
    rep.page_turn_ready = (rep.tts_cursor_ratio >= 0.85) ? 1 : 0;
    /* Maintain accessible vertical rhythm >= 1.5x line-height */
    rep.recommended_line_height = 1.55 + 0.12 * (safe_scale - 1.0);
    if (rep.recommended_line_height < 1.50) {
        rep.recommended_line_height = 1.50;
    }
    return rep;
}

int32_t pra_ai_book_branch_is_unlocked(
    const pra_ai_book_branch_t *branch,
    uint32_t                    current_page,
    uint64_t                    story_flags
) {
    if (!branch) {
        return 0;
    }
    if (branch->from_page != current_page) {
        return 0;
    }
    if ((story_flags & branch->required_flags) != branch->required_flags) {
        return 0;
    }
    if ((story_flags & branch->forbidden_flags) != 0ULL) {
        return 0;
    }
    return 1;
}

int32_t pra_ai_book_apply_branch(
    pra_ai_book_progress_t     *progress,
    const pra_ai_book_branch_t *branch
) {
    if (!progress || !branch) {
        return -1;
    }
    if (!pra_ai_book_branch_is_unlocked(branch, progress->current_page, progress->story_flags)) {
        return -2;
    }
    progress->current_page = branch->to_page;
    progress->story_flags |= branch->grant_flags;
    progress->bookmark_hash = pra_ai_book_compute_bookmark_hash(
        progress->current_page, progress->words_read, progress->story_flags
    );
    return 0;
}

int32_t pra_ai_book_detect_cycle(
    const pra_ai_book_branch_t *branches,
    size_t                      count,
    uint32_t                    start_page
) {
    if (!branches || count == 0u) {
        return 0;
    }
    /* Bounded DFS over page graph (up to 64 unique page vertices) */
    uint32_t pages[64];
    uint8_t state[64]; /* 0 = unvisited, 1 = visiting, 2 = done */
    size_t page_count = 0u;

    pages[page_count] = start_page;
    state[page_count] = 0u;
    page_count += 1u;

    for (size_t i = 0; i < count && page_count < 62u; ++i) {
        uint32_t endpoints[2] = { branches[i].from_page, branches[i].to_page };
        for (size_t e = 0; e < 2u; ++e) {
            int found = 0;
            for (size_t p = 0; p < page_count; ++p) {
                if (pages[p] == endpoints[e]) { found = 1; break; }
            }
            if (!found && page_count < 64u) {
                pages[page_count] = endpoints[e];
                state[page_count] = 0u;
                page_count += 1u;
            }
        }
    }

    size_t stack_node[64];
    size_t stack_edge[64];
    size_t sp = 0u;

    state[0] = 1u;
    stack_node[sp] = 0u;
    stack_edge[sp] = 0u;
    sp += 1u;

    while (sp > 0u) {
        size_t u_idx = stack_node[sp - 1u];
        size_t e_idx = stack_edge[sp - 1u];
        uint32_t u_page = pages[u_idx];
        int pushed = 0;

        for (size_t i = e_idx; i < count; ++i) {
            if (branches[i].from_page != u_page) {
                continue;
            }
            stack_edge[sp - 1u] = i + 1u;
            size_t v_idx = page_count;
            for (size_t p = 0; p < page_count; ++p) {
                if (pages[p] == branches[i].to_page) { v_idx = p; break; }
            }
            if (v_idx == page_count) {
                continue;
            }
            if (state[v_idx] == 1u) {
                return 1; /* Back-edge discovered -> cycle */
            }
            if (state[v_idx] == 0u && sp < 64u) {
                state[v_idx] = 1u;
                stack_node[sp] = v_idx;
                stack_edge[sp] = 0u;
                sp += 1u;
                pushed = 1;
                break;
            }
        }
        if (!pushed) {
            state[u_idx] = 2u;
            sp -= 1u;
        }
    }
    return 0;
}

uint64_t pra_ai_book_compute_bookmark_hash(
    uint32_t current_page,
    uint32_t words_read,
    uint64_t story_flags
) {
    uint64_t h = 14695981039346656037ULL;
    h = pra_book_fnv_mix(h, (uint64_t)current_page);
    h = pra_book_fnv_mix(h, (uint64_t)words_read);
    h = pra_book_fnv_mix(h, story_flags);
    h = pra_book_fnv_mix(h, 0x505241424F4F4BULL); /* "PRABOOK" domain salt */
    return h;
}

int32_t pra_ai_book_verify_bookmark(const pra_ai_book_progress_t *progress) {
    if (!progress) {
        return 0;
    }
    uint64_t expected = pra_ai_book_compute_bookmark_hash(
        progress->current_page, progress->words_read, progress->story_flags
    );
    return (expected == progress->bookmark_hash) ? 1 : 0;
}
