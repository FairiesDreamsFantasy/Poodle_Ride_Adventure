/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file storybook_pagination_narration.hpp
 * @brief C++20 Storybook paginator, WCAG theme verifier, and narration scheduler.
 */

#ifndef PRA_ENGINE_STORYBOOK_PAGINATION_NARRATION_HPP
#define PRA_ENGINE_STORYBOOK_PAGINATION_NARRATION_HPP

#include <cstdint>
#include <optional>
#include <vector>
#include "storybook_pagination_narration.h"

namespace pra::engine::storybook {

enum class ThemeKind : std::int32_t {
    White = PRA_STORY_THEME_WHITE,
    Cream = PRA_STORY_THEME_CREAM,
    Night = PRA_STORY_THEME_NIGHT
};

class StorybookEngine {
public:
    explicit StorybookEngine(double min_stagger_ms = PRA_STORY_IPADOS_STAGGER_MS) noexcept;

    static PraStoryThemePalette resolve_theme(ThemeKind preferred, std::int32_t hour_24, std::int32_t minute) noexcept;
    static PraPaginationResult paginate(const std::vector<std::uint16_t> &word_lengths,
                                        std::uint32_t max_chars_per_line,
                                        std::uint32_t max_lines_per_page,
                                        double reading_wpm = 155.0) noexcept;

    bool enqueue_narration(std::uint32_t page_index, std::uint32_t word_count, double wpm, bool urgent, double now_ms) noexcept;
    std::optional<PraNarrationItem> poll_ready(double now_ms) noexcept;
    void cancel_all() noexcept;
    std::uint64_t epoch() const noexcept { return queue_.epoch_token; }

private:
    PraNarrationQueue queue_{};
};

} // namespace pra::engine::storybook

#endif /* PRA_ENGINE_STORYBOOK_PAGINATION_NARRATION_HPP */
