// SPDX-License-Identifier: GPL-3.0-or-later
#ifndef PRA_AI_ACCESSIBILITY_ARIA_TTS_HPP
#define PRA_AI_ACCESSIBILITY_ARIA_TTS_HPP

#include <array>
#include <cstddef>
#include <cstdint>
#include <optional>
#include <span>

namespace pra::ai::accessibility_aria {

inline constexpr std::size_t kMaxQueue = 32;
inline constexpr std::size_t kHistorySize = 16;
inline constexpr double kIpadosMinStaggerMs = 180.0;
inline constexpr double kMinTouchTargetPx = 44.0;

enum class Politeness : std::uint8_t {
    Polite = 0,
    Assertive = 1,
    Emergency = 2
};

enum class CompassSector : std::uint8_t {
    N = 0, NE = 1, E = 2, SE = 3, S = 4, SW = 5, W = 6, NW = 7
};

struct Utterance {
    std::uint64_t semantic_hash{0};
    std::uint32_t category_id{0};
    Politeness politeness{Politeness::Polite};
    double queued_at_ms{0.0};
    double estimated_duration_ms{450.0};
    std::uint16_t char_count{0};
};

struct ContrastAudit {
    double ratio{1.0};
    bool passes_aa_normal{false};
    bool passes_aa_large{false};
    bool passes_aaa_normal{false};
};

class AriaScheduler {
public:
    explicit AriaScheduler(double dedup_cooldown_ms = 1800.0, double min_stagger_ms = kIpadosMinStaggerMs) noexcept;
    bool enqueue(
        std::uint64_t semantic_hash,
        std::uint32_t category_id,
        Politeness politeness,
        double now_ms,
        double est_duration_ms,
        std::uint16_t char_count
    ) noexcept;
    [[nodiscard]] std::optional<Utterance> poll_next(double now_ms) noexcept;
    void cancel_all() noexcept { queue_len_ = 0; }
    [[nodiscard]] std::uint32_t suppressed_duplicates() const noexcept { return suppressed_; }
    [[nodiscard]] std::size_t pending_count() const noexcept { return queue_len_; }

private:
    struct HistoryEntry {
        std::uint64_t hash{0};
        std::uint32_t category{0};
        double spoken_ms{0.0};
        bool valid{false};
    };

    [[nodiscard]] bool is_duplicate(std::uint64_t hash, double now_ms) const noexcept;

    std::array<Utterance, kMaxQueue> queue_{};
    std::size_t queue_len_{0};
    std::array<HistoryEntry, kHistorySize> history_{};
    std::size_t hist_cursor_{0};
    double cooldown_ms_{1800.0};
    double min_stagger_ms_{kIpadosMinStaggerMs};
    double next_allowed_ms_{0.0};
    std::uint32_t suppressed_{0};
};

class CompassHysteresis {
public:
    explicit CompassHysteresis(double hysteresis_deg = 4.0) noexcept;
    [[nodiscard]] std::optional<CompassSector> update(double heading_deg) noexcept;
    [[nodiscard]] CompassSector current() const noexcept { return current_; }

private:
    CompassSector current_{CompassSector::N};
    double hysteresis_deg_{4.0};
    bool initialized_{false};
};

[[nodiscard]] std::uint64_t fnv1a64(std::span<const std::uint8_t> bytes) noexcept;
[[nodiscard]] double estimate_speech_ms(
    std::uint32_t char_count,
    std::uint32_t comma_count,
    std::uint32_t sentence_stops,
    double speech_rate = 1.0
) noexcept;
[[nodiscard]] ContrastAudit audit_contrast(
    std::uint8_t bg_r, std::uint8_t bg_g, std::uint8_t bg_b,
    std::uint8_t fg_r, std::uint8_t fg_g, std::uint8_t fg_b
) noexcept;
[[nodiscard]] bool touch_target_accessible(double width_px, double height_px) noexcept;

} // namespace pra::ai::accessibility_aria

#endif // PRA_AI_ACCESSIBILITY_ARIA_TTS_HPP
