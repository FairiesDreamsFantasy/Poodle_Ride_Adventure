/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (C++20 Header)
 */
#ifndef PRA_AI_BOOK_PACING_HPP
#define PRA_AI_BOOK_PACING_HPP

#include <cstdint>
#include <vector>

namespace pra::ai::storybook {

enum class BookTheme : std::uint8_t {
    White = 0,
    Cream = 1,
    Night = 2
};

struct ThemeSpec {
    BookTheme theme{BookTheme::Cream};
    std::uint32_t bg_rgb{0xFDF6E3u};
    std::uint32_t fg_rgb{0x2B2118u};
    double contrast_ratio{0.0};
    double blue_light_reduction_pct{0.0};
    bool auto_night_enforced{false};
    bool wcag_aaa_pass{false};
};

struct StoryBranch {
    std::uint32_t branch_id{0u};
    std::uint32_t from_page{0u};
    std::uint32_t to_page{0u};
    std::uint64_t required_flags{0u};
    std::uint64_t forbidden_flags{0u};
    std::uint64_t grant_flags{0u};
};

struct StoryProgress {
    std::uint32_t current_page{0u};
    std::uint32_t words_read{0u};
    std::uint64_t story_flags{0u};
    std::uint64_t bookmark_hash{0u};
};

struct PacingReport {
    double estimated_read_sec{0.0};
    double tts_cursor_ratio{0.0};
    bool page_turn_ready{false};
    double recommended_line_height{1.55};
};

class StorybookPacingDirector {
public:
    static constexpr int kNightStartHour = 16;
    static constexpr int kNightEndHour = 3;

    [[nodiscard]] static bool is_night_wellness_hour(int local_hour_24) noexcept;
    [[nodiscard]] static double relative_luminance(std::uint32_t rgb) noexcept;
    [[nodiscard]] static double contrast_ratio(std::uint32_t fg_rgb, std::uint32_t bg_rgb) noexcept;
    [[nodiscard]] static ThemeSpec resolve_theme(BookTheme user_pref, int local_hour_24) noexcept;
    [[nodiscard]] static PacingReport estimate_pacing(
        std::uint32_t word_count,
        std::uint32_t sentence_count,
        double wpm,
        double elapsed_sec,
        double font_scale
    ) noexcept;
    [[nodiscard]] static bool is_branch_unlocked(
        const StoryBranch& branch,
        std::uint32_t current_page,
        std::uint64_t story_flags
    ) noexcept;
    static bool apply_branch(StoryProgress& progress, const StoryBranch& branch) noexcept;
    [[nodiscard]] static bool detect_cycle(const std::vector<StoryBranch>& branches, std::uint32_t start_page);
    [[nodiscard]] static std::uint64_t compute_bookmark_hash(
        std::uint32_t current_page,
        std::uint32_t words_read,
        std::uint64_t story_flags
    ) noexcept;
    [[nodiscard]] static bool verify_bookmark(const StoryProgress& progress) noexcept;
};

}  // namespace pra::ai::storybook

#endif  // PRA_AI_BOOK_PACING_HPP
