/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (C++20)
 */
#include "pra_ai_book_pacing.hpp"

#include <algorithm>
#include <cmath>
#include <unordered_map>

namespace pra::ai::storybook {

namespace {
double linearize_channel(std::uint8_t c) noexcept {
    const double s = static_cast<double>(c) / 255.0;
    return (s <= 0.03928) ? (s / 12.92) : std::pow((s + 0.055) / 1.055, 2.4);
}

constexpr std::uint64_t fnv_mix(std::uint64_t h, std::uint64_t v) noexcept {
    return (h ^ v) * 1099511628211ULL;
}
}  // namespace

bool StorybookPacingDirector::is_night_wellness_hour(int local_hour_24) noexcept {
    int h = local_hour_24 % 24;
    if (h < 0) h += 24;
    return h >= kNightStartHour || h < kNightEndHour;
}

double StorybookPacingDirector::relative_luminance(std::uint32_t rgb) noexcept {
    const auto r = static_cast<std::uint8_t>((rgb >> 16u) & 0xFFu);
    const auto g = static_cast<std::uint8_t>((rgb >> 8u) & 0xFFu);
    const auto b = static_cast<std::uint8_t>(rgb & 0xFFu);
    return 0.2126 * linearize_channel(r) + 0.7152 * linearize_channel(g) + 0.0722 * linearize_channel(b);
}

double StorybookPacingDirector::contrast_ratio(std::uint32_t fg_rgb, std::uint32_t bg_rgb) noexcept {
    const double l1 = relative_luminance(fg_rgb);
    const double l2 = relative_luminance(bg_rgb);
    return (std::max(l1, l2) + 0.05) / (std::min(l1, l2) + 0.05);
}

ThemeSpec StorybookPacingDirector::resolve_theme(BookTheme user_pref, int local_hour_24) noexcept {
    ThemeSpec spec{};
    const bool night_window = is_night_wellness_hour(local_hour_24);
    const BookTheme active = night_window ? BookTheme::Night : user_pref;
    spec.theme = active;
    spec.auto_night_enforced = night_window;

    switch (active) {
        case BookTheme::White:
            spec.bg_rgb = 0xFFFFFFu;
            spec.fg_rgb = 0x1A1A1Au;
            spec.blue_light_reduction_pct = 0.0;
            break;
        case BookTheme::Cream:
            spec.bg_rgb = 0xFDF6E3u;
            spec.fg_rgb = 0x2B2118u;
            spec.blue_light_reduction_pct = 24.0;
            break;
        case BookTheme::Night:
            spec.bg_rgb = 0x121016u;
            spec.fg_rgb = 0xF3E6C8u;
            spec.blue_light_reduction_pct = 78.0;
            break;
    }
    spec.contrast_ratio = contrast_ratio(spec.fg_rgb, spec.bg_rgb);
    spec.wcag_aaa_pass = spec.contrast_ratio >= 7.0;
    return spec;
}

PacingReport StorybookPacingDirector::estimate_pacing(
    std::uint32_t word_count,
    std::uint32_t sentence_count,
    double wpm,
    double elapsed_sec,
    double font_scale
) noexcept {
    const double safe_wpm = std::clamp(wpm, 60.0, 400.0);
    const double safe_elapsed = std::max(0.0, elapsed_sec);
    const double safe_scale = std::clamp(font_scale, 0.75, 2.5);

    double base_sec = (static_cast<double>(word_count) / safe_wpm) * 60.0
                    + static_cast<double>(sentence_count) * 0.35;
    if (base_sec < 1.0 && word_count > 0u) base_sec = 1.0;

    const double ratio = (base_sec <= 1e-6) ? 1.0 : std::min(1.0, safe_elapsed / base_sec);
    const double lh = std::max(1.50, 1.55 + 0.12 * (safe_scale - 1.0));
    return PacingReport{base_sec, ratio, ratio >= 0.85, lh};
}

bool StorybookPacingDirector::is_branch_unlocked(
    const StoryBranch& branch,
    std::uint32_t current_page,
    std::uint64_t story_flags
) noexcept {
    return branch.from_page == current_page
        && (story_flags & branch.required_flags) == branch.required_flags
        && (story_flags & branch.forbidden_flags) == 0ULL;
}

bool StorybookPacingDirector::apply_branch(StoryProgress& progress, const StoryBranch& branch) noexcept {
    if (!is_branch_unlocked(branch, progress.current_page, progress.story_flags)) {
        return false;
    }
    progress.current_page = branch.to_page;
    progress.story_flags |= branch.grant_flags;
    progress.bookmark_hash = compute_bookmark_hash(progress.current_page, progress.words_read, progress.story_flags);
    return true;
}

bool StorybookPacingDirector::detect_cycle(const std::vector<StoryBranch>& branches, std::uint32_t start_page) {
    std::unordered_map<std::uint32_t, std::vector<std::uint32_t>> adj;
    for (const auto& b : branches) {
        adj[b.from_page].push_back(b.to_page);
    }
    std::unordered_map<std::uint32_t, int> state;
    auto dfs = [&](auto&& self, std::uint32_t u) -> bool {
        state[u] = 1;
        auto it = adj.find(u);
        if (it != adj.end()) {
            for (std::uint32_t v : it->second) {
                if (state[v] == 1) return true;
                if (state[v] == 0 && self(self, v)) return true;
            }
        }
        state[u] = 2;
        return false;
    };
    return dfs(dfs, start_page);
}

std::uint64_t StorybookPacingDirector::compute_bookmark_hash(
    std::uint32_t current_page,
    std::uint32_t words_read,
    std::uint64_t story_flags
) noexcept {
    std::uint64_t h = 14695981039346656037ULL;
    h = fnv_mix(h, current_page);
    h = fnv_mix(h, words_read);
    h = fnv_mix(h, story_flags);
    h = fnv_mix(h, 0x505241424F4F4BULL);
    return h;
}

bool StorybookPacingDirector::verify_bookmark(const StoryProgress& progress) noexcept {
    return progress.bookmark_hash == compute_bookmark_hash(progress.current_page, progress.words_read, progress.story_flags);
}

}  // namespace pra::ai::storybook
