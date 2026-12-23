// SPDX-License-Identifier: GPL-3.0-or-later
#include "accessibility_aria_tts.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::accessibility_aria {

namespace {
[[nodiscard]] double wrap360(double deg) noexcept {
    if (!std::isfinite(deg)) return 0.0;
    double r = std::fmod(deg, 360.0);
    return r < 0.0 ? r + 360.0 : r;
}

[[nodiscard]] double shortest_delta(double a, double b) noexcept {
    double d = std::fmod(b - a + 540.0, 360.0) - 180.0;
    return d < -180.0 ? d + 360.0 : d;
}

[[nodiscard]] double srgb_to_linear(std::uint8_t c) noexcept {
    const double s = static_cast<double>(c) / 255.0;
    return s <= 0.03928 ? (s / 12.92) : std::pow((s + 0.055) / 1.055, 2.4);
}
} // namespace

std::uint64_t fnv1a64(std::span<const std::uint8_t> bytes) noexcept {
    std::uint64_t h = 14695981039346656037ull;
    for (std::uint8_t b : bytes) {
        h ^= static_cast<std::uint64_t>(b);
        h *= 1099511628211ull;
    }
    return h;
}

AriaScheduler::AriaScheduler(double dedup_cooldown_ms, double min_stagger_ms) noexcept
    : cooldown_ms_((std::isfinite(dedup_cooldown_ms) && dedup_cooldown_ms >= 0.0) ? dedup_cooldown_ms : 1800.0),
      min_stagger_ms_((std::isfinite(min_stagger_ms) && min_stagger_ms >= kIpadosMinStaggerMs)
                          ? min_stagger_ms
                          : kIpadosMinStaggerMs) {}

bool AriaScheduler::is_duplicate(std::uint64_t hash, double now_ms) const noexcept {
    for (const auto& h : history_) {
        if (h.valid && h.hash == hash && (now_ms - h.spoken_ms) < cooldown_ms_) {
            return true;
        }
    }
    for (std::size_t i = 0; i < queue_len_; ++i) {
        if (queue_[i].semantic_hash == hash) {
            return true;
        }
    }
    return false;
}

bool AriaScheduler::enqueue(
    std::uint64_t semantic_hash,
    std::uint32_t category_id,
    Politeness politeness,
    double now_ms,
    double est_duration_ms,
    std::uint16_t char_count
) noexcept {
    if (!std::isfinite(now_ms)) return false;
    if (politeness != Politeness::Emergency && is_duplicate(semantic_hash, now_ms)) {
        ++suppressed_;
        return false;
    }
    if (politeness == Politeness::Emergency) {
        queue_len_ = 0;
    }
    if (queue_len_ >= kMaxQueue) {
        std::size_t drop = 0;
        for (std::size_t i = 1; i < queue_len_; ++i) {
            if (static_cast<std::uint8_t>(queue_[i].politeness) < static_cast<std::uint8_t>(queue_[drop].politeness)) {
                drop = i;
            }
        }
        if (static_cast<std::uint8_t>(queue_[drop].politeness) > static_cast<std::uint8_t>(politeness)) {
            return false;
        }
        for (std::size_t i = drop + 1; i < queue_len_; ++i) {
            queue_[i - 1] = queue_[i];
        }
        --queue_len_;
    }

    Utterance u{
        semantic_hash,
        category_id,
        politeness,
        now_ms,
        (std::isfinite(est_duration_ms) && est_duration_ms > 50.0) ? est_duration_ms : 450.0,
        char_count
    };
    std::size_t pos = queue_len_;
    while (pos > 0 && static_cast<std::uint8_t>(queue_[pos - 1].politeness) < static_cast<std::uint8_t>(politeness)) {
        queue_[pos] = queue_[pos - 1];
        --pos;
    }
    queue_[pos] = u;
    ++queue_len_;
    return true;
}

std::optional<Utterance> AriaScheduler::poll_next(double now_ms) noexcept {
    if (queue_len_ == 0 || !std::isfinite(now_ms)) return std::nullopt;
    if (queue_[0].politeness != Politeness::Emergency && now_ms < next_allowed_ms_) {
        return std::nullopt;
    }
    const Utterance next = queue_[0];
    for (std::size_t i = 1; i < queue_len_; ++i) {
        queue_[i - 1] = queue_[i];
    }
    --queue_len_;

    history_[hist_cursor_] = HistoryEntry{next.semantic_hash, next.category_id, now_ms, true};
    hist_cursor_ = (hist_cursor_ + 1) % kHistorySize;
    next_allowed_ms_ = now_ms + min_stagger_ms_;
    return next;
}

CompassHysteresis::CompassHysteresis(double hysteresis_deg) noexcept
    : hysteresis_deg_(std::clamp(std::isfinite(hysteresis_deg) ? hysteresis_deg : 4.0, 0.0, 15.0)) {}

std::optional<CompassSector> CompassHysteresis::update(double heading_deg) noexcept {
    if (!std::isfinite(heading_deg)) return std::nullopt;
    const double deg = wrap360(heading_deg);
    const auto raw = static_cast<CompassSector>(static_cast<std::uint32_t>(std::floor((deg + 22.5) / 45.0)) & 7u);
    if (!initialized_) {
        current_ = raw;
        initialized_ = true;
        return current_;
    }
    const double center = static_cast<double>(static_cast<std::uint8_t>(current_)) * 45.0;
    if (std::fabs(shortest_delta(center, deg)) <= 22.5 + hysteresis_deg_) {
        return std::nullopt;
    }
    if (raw != current_) {
        current_ = raw;
        return current_;
    }
    return std::nullopt;
}

double estimate_speech_ms(
    std::uint32_t char_count,
    std::uint32_t comma_count,
    std::uint32_t sentence_stops,
    double speech_rate
) noexcept {
    const double rate = (std::isfinite(speech_rate) && speech_rate >= 0.4 && speech_rate <= 3.0) ? speech_rate : 1.0;
    const double base_ms = (static_cast<double>(char_count) * 62.0) / rate;
    const double pauses_ms = (static_cast<double>(comma_count) * 160.0 + static_cast<double>(sentence_stops) * 320.0) / std::sqrt(rate);
    return std::max(kIpadosMinStaggerMs, base_ms + pauses_ms);
}

ContrastAudit audit_contrast(
    std::uint8_t bg_r, std::uint8_t bg_g, std::uint8_t bg_b,
    std::uint8_t fg_r, std::uint8_t fg_g, std::uint8_t fg_b
) noexcept {
    const double l1 = 0.2126 * srgb_to_linear(bg_r) + 0.7152 * srgb_to_linear(bg_g) + 0.0722 * srgb_to_linear(bg_b);
    const double l2 = 0.2126 * srgb_to_linear(fg_r) + 0.7152 * srgb_to_linear(fg_g) + 0.0722 * srgb_to_linear(fg_b);
    const double ratio = (std::max(l1, l2) + 0.05) / (std::min(l1, l2) + 0.05);
    return ContrastAudit{ratio, ratio >= 4.5, ratio >= 3.0, ratio >= 7.0};
}

bool touch_target_accessible(double width_px, double height_px) noexcept {
    return std::isfinite(width_px) && std::isfinite(height_px)
        && width_px >= kMinTouchTargetPx && height_px >= kMinTouchTargetPx;
}

} // namespace pra::ai::accessibility_aria
