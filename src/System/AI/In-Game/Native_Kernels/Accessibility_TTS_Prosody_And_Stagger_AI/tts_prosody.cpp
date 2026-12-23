// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (C++20 Implementation)

#include "tts_prosody.hpp"

#include <algorithm>
#include <cctype>
#include <cmath>

namespace pra::ai::tts {

TtsProsodyScheduler::TtsProsodyScheduler(VerbosityProfile verbosity, double min_stagger_ms) noexcept
    : verbosity_(verbosity),
      min_stagger_ms_(min_stagger_ms >= kIPadOSMinStaggerMs ? min_stagger_ms : kIPadOSMinStaggerMs) {}

ProsodyEnvelope TtsProsodyScheduler::compute_prosody(SpeechMood mood, double user_rate_scale) noexcept {
    const double scale = std::clamp(user_rate_scale > 0.0 ? user_rate_scale : 1.0, 0.70, 1.40);
    double base_rate = 1.0;
    double pitch = 1.0;
    double volume = 1.0;
    double pre_ms = 0.0;
    double post_ms = 120.0;

    switch (mood) {
        case SpeechMood::Storybook:
            base_rate = 0.92; pitch = 0.98; volume = 0.96; pre_ms = 80.0; post_ms = 220.0;
            break;
        case SpeechMood::Navigation:
            base_rate = 1.08; pitch = 1.02; volume = 1.00; pre_ms = 0.0; post_ms = 90.0;
            break;
        case SpeechMood::Landmark:
            base_rate = 0.98; pitch = 1.05; volume = 1.00; pre_ms = 40.0; post_ms = 160.0;
            break;
        case SpeechMood::Urgent:
            base_rate = 1.18; pitch = 1.12; volume = 1.00; pre_ms = 0.0; post_ms = 60.0;
            break;
        case SpeechMood::Celebration:
            base_rate = 1.04; pitch = 1.14; volume = 1.00; pre_ms = 50.0; post_ms = 180.0;
            break;
        case SpeechMood::Neutral:
            break;
    }

    return ProsodyEnvelope{
        std::clamp(base_rate * scale, 0.75, 1.35),
        std::clamp(pitch, 0.85, 1.20),
        std::clamp(volume, 0.20, 1.00),
        pre_ms,
        post_ms
    };
}

UtteranceTiming TtsProsodyScheduler::estimate_timing(std::string_view text, double rate) noexcept {
    UtteranceTiming out{};
    if (text.empty()) {
        return out;
    }

    bool in_word = false;
    double pause_ms = 0.0;

    for (unsigned char c : text) {
        if (std::isalnum(c) != 0 || c == '\'') {
            if (!in_word) {
                out.word_count += 1U;
                in_word = true;
            }
        } else {
            in_word = false;
            if (c == ',') {
                out.clause_breaks += 1U;
                pause_ms += 140.0;
            } else if (c == ';' || c == ':') {
                out.clause_breaks += 1U;
                pause_ms += 220.0;
            } else if (c == '.' || c == '!' || c == '?') {
                out.sentence_breaks += 1U;
                pause_ms += 340.0;
            }
        }
    }

    const double clamped_rate = std::clamp(rate > 0.0 ? rate : 1.0, 0.50, 2.00);
    const double ms_per_word = (60000.0 / kBaseWpm) / clamped_rate;
    out.speech_ms = static_cast<double>(out.word_count) * ms_per_word;
    out.pause_ms = pause_ms / std::sqrt(clamped_rate);
    out.total_ms = out.speech_ms + out.pause_ms;
    return out;
}

bool TtsProsodyScheduler::passes_verbosity(VerbosityProfile verbosity, std::uint32_t priority) noexcept {
    switch (verbosity) {
        case VerbosityProfile::Concise:  return priority >= 3U;
        case VerbosityProfile::Balanced: return priority >= 2U;
        case VerbosityProfile::Detailed: return true;
    }
    return true;
}

bool TtsProsodyScheduler::can_dispatch(double now_ms, bool is_urgent) const noexcept {
    if (is_urgent) {
        return (now_ms - last_speak_ms_) >= (0.5 * min_stagger_ms_);
    }
    if (state_ == SchedulerState::Speaking) {
        return false;
    }
    if (now_ms < cooldown_until_ms_) {
        return false;
    }
    return (now_ms - last_speak_ms_) >= min_stagger_ms_;
}

double TtsProsodyScheduler::dispatch(double now_ms, double estimated_ms, bool is_urgent) noexcept {
    if (!can_dispatch(now_ms, is_urgent)) {
        const double wait_stagger = (last_speak_ms_ + min_stagger_ms_) - now_ms;
        const double wait_cool = cooldown_until_ms_ - now_ms;
        const double wait = std::max(wait_stagger, wait_cool);
        return wait > 0.0 ? wait : min_stagger_ms_;
    }
    state_ = SchedulerState::Speaking;
    last_speak_ms_ = now_ms;
    cooldown_until_ms_ = now_ms + (estimated_ms > 0.0 ? estimated_ms : 250.0) + min_stagger_ms_;
    retry_count_ = 0U;
    dispatched_count_ += 1U;
    return 0.0;
}

void TtsProsodyScheduler::on_complete(double now_ms) noexcept {
    state_ = SchedulerState::Cooldown;
    cooldown_until_ms_ = now_ms + min_stagger_ms_;
    retry_count_ = 0U;
}

double TtsProsodyScheduler::on_stall(double now_ms) noexcept {
    if (retry_count_ >= kMaxRetries) {
        state_ = SchedulerState::Idle;
        retry_count_ = 0U;
        dropped_count_ += 1U;
        cooldown_until_ms_ = now_ms + min_stagger_ms_;
        return -1.0;
    }
    const double backoff_ms = min_stagger_ms_ * static_cast<double>(1U << retry_count_);
    retry_count_ += 1U;
    state_ = SchedulerState::Backoff;
    cooldown_until_ms_ = now_ms + backoff_ms;
    return backoff_ms;
}

} // namespace pra::ai::tts
