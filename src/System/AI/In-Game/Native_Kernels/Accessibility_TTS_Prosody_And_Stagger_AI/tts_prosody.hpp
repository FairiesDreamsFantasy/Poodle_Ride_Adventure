// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (C++20 Header)

#ifndef PRA_AI_TTS_HPP
#define PRA_AI_TTS_HPP

#include <cstddef>
#include <cstdint>
#include <string_view>

namespace pra::ai::tts {

enum class SpeechMood : std::uint8_t {
    Neutral = 0,
    Storybook = 1,
    Navigation = 2,
    Landmark = 3,
    Urgent = 4,
    Celebration = 5
};

enum class VerbosityProfile : std::uint8_t {
    Concise = 0,
    Balanced = 1,
    Detailed = 2
};

enum class SchedulerState : std::uint8_t {
    Idle = 0,
    Speaking = 1,
    Cooldown = 2,
    Backoff = 3
};

struct ProsodyEnvelope {
    double rate{1.0};
    double pitch{1.0};
    double volume{1.0};
    double pre_pause_ms{0.0};
    double post_pause_ms{120.0};
};

struct UtteranceTiming {
    std::size_t word_count{0};
    std::size_t clause_breaks{0};
    std::size_t sentence_breaks{0};
    double speech_ms{0.0};
    double pause_ms{0.0};
    double total_ms{0.0};
};

class TtsProsodyScheduler {
public:
    static constexpr double kIPadOSMinStaggerMs = 180.0;
    static constexpr std::uint32_t kMaxRetries = 3U;
    static constexpr double kBaseWpm = 165.0;

    explicit TtsProsodyScheduler(VerbosityProfile verbosity = VerbosityProfile::Balanced,
                                 double min_stagger_ms = kIPadOSMinStaggerMs) noexcept;

    [[nodiscard]] static ProsodyEnvelope compute_prosody(SpeechMood mood, double user_rate_scale = 1.0) noexcept;
    [[nodiscard]] static UtteranceTiming estimate_timing(std::string_view text, double rate = 1.0) noexcept;
    [[nodiscard]] static bool passes_verbosity(VerbosityProfile verbosity, std::uint32_t priority) noexcept;

    [[nodiscard]] bool can_dispatch(double now_ms, bool is_urgent = false) const noexcept;
    double dispatch(double now_ms, double estimated_ms, bool is_urgent = false) noexcept;
    void on_complete(double now_ms) noexcept;
    double on_stall(double now_ms) noexcept;

    [[nodiscard]] SchedulerState state() const noexcept { return state_; }
    [[nodiscard]] std::uint32_t dispatched_count() const noexcept { return dispatched_count_; }
    [[nodiscard]] std::uint32_t dropped_count() const noexcept { return dropped_count_; }

private:
    SchedulerState state_{SchedulerState::Idle};
    VerbosityProfile verbosity_;
    double last_speak_ms_{-1e9};
    double cooldown_until_ms_{0.0};
    double min_stagger_ms_;
    std::uint32_t retry_count_{0};
    std::uint32_t dispatched_count_{0};
    std::uint32_t dropped_count_{0};
};

} // namespace pra::ai::tts

#endif // PRA_AI_TTS_HPP
