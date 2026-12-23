/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file storybook_pagination_narration.cpp
 * @brief C++20 wrapper for Storybook pagination, contrast, and narration queue.
 */

#include "storybook_pagination_narration.hpp"

namespace pra::engine::storybook {

StorybookEngine::StorybookEngine(double min_stagger_ms) noexcept {
    pra_story_narr_init(&queue_, min_stagger_ms);
}

PraStoryThemePalette StorybookEngine::resolve_theme(ThemeKind preferred,
                                                    std::int32_t hour_24,
                                                    std::int32_t minute) noexcept {
    PraStoryThemePalette out{};
    pra_story_resolve_theme_palette(static_cast<std::int32_t>(preferred), hour_24, minute, &out);
    return out;
}

PraPaginationResult StorybookEngine::paginate(const std::vector<std::uint16_t> &word_lengths,
                                              std::uint32_t max_chars_per_line,
                                              std::uint32_t max_lines_per_page,
                                              double reading_wpm) noexcept {
    PraPaginationResult out{};
    pra_story_paginate_word_lengths(
        word_lengths.empty() ? nullptr : word_lengths.data(),
        static_cast<std::uint32_t>(word_lengths.size()),
        max_chars_per_line,
        max_lines_per_page,
        reading_wpm,
        &out
    );
    return out;
}

bool StorybookEngine::enqueue_narration(std::uint32_t page_index,
                                        std::uint32_t word_count,
                                        double wpm,
                                        bool urgent,
                                        double now_ms) noexcept {
    return pra_story_narr_enqueue(&queue_, page_index, word_count, wpm, urgent ? 1u : 0u, now_ms) == PRA_STORY_ERR_OK;
}

std::optional<PraNarrationItem> StorybookEngine::poll_ready(double now_ms) noexcept {
    PraNarrationItem item{};
    if (pra_story_narr_poll_ready(&queue_, now_ms, &item) == PRA_STORY_ERR_OK) {
        return item;
    }
    return std::nullopt;
}

void StorybookEngine::cancel_all() noexcept {
    pra_story_narr_cancel_all(&queue_);
}

} // namespace pra::engine::storybook
