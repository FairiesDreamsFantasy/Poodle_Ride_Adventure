// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (C++20 Implementation)

#include "ads_cadence.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::ads {

namespace {

double linearize_channel(std::uint8_t ch) noexcept {
    const double c = static_cast<double>(ch) / 255.0;
    return (c <= 0.03928) ? (c / 12.92) : std::pow((c + 0.055) / 1.055, 2.4);
}

} // namespace

bool AdsCadenceController::should_trigger_level_break(std::uint32_t from_level, std::uint32_t to_level) noexcept {
    return from_level > 0U && to_level == (from_level + 1U) && ((from_level % kLevelInterval) == 0U);
}

bool AdsCadenceController::can_revive_zone13(std::uint32_t zone_id, std::uint32_t max_revives) const noexcept {
    if (zone_id != kReviveZoneId) {
        return false;
    }
    const std::uint32_t limit = max_revives > 0U ? max_revives : 1U;
    return revive_z13_uses_ < limit;
}

bool AdsCadenceController::begin(AdTriggerKind trigger) noexcept {
    if (trigger == AdTriggerKind::None) {
        return false;
    }
    state_ = AdSessionState::LockedPlay;
    trigger_ = trigger;
    elapsed_sec_ = 0.0;
    skip_unlocked_ = false;
    gameplay_audio_muted_ = true;
    if (trigger == AdTriggerKind::ReviveZone13) {
        revive_z13_uses_ += 1U;
    }
    return true;
}

bool AdsCadenceController::tick(double dt_sec) noexcept {
    if (dt_sec < 0.0) {
        return false;
    }
    if (state_ != AdSessionState::LockedPlay && state_ != AdSessionState::Skippable) {
        return false;
    }
    elapsed_sec_ += dt_sec;
    if (elapsed_sec_ >= kSkipUnlockSec) {
        skip_unlocked_ = true;
        state_ = AdSessionState::Skippable;
    }
    if (elapsed_sec_ >= kAutoContinueSec) {
        state_ = AdSessionState::Completed;
        gameplay_audio_muted_ = false;
        completed_count_ += 1U;
        return true;
    }
    return false;
}

bool AdsCadenceController::request_skip() noexcept {
    if (state_ != AdSessionState::Skippable || !skip_unlocked_) {
        return false;
    }
    state_ = AdSessionState::Completed;
    gameplay_audio_muted_ = false;
    skipped_count_ += 1U;
    completed_count_ += 1U;
    return true;
}

double AdsCadenceController::seconds_until_skip() const noexcept {
    if (skip_unlocked_) {
        return 0.0;
    }
    return std::max(0.0, kSkipUnlockSec - elapsed_sec_);
}

double AdsCadenceController::seconds_until_auto() const noexcept {
    if (state_ == AdSessionState::Completed || state_ == AdSessionState::Idle) {
        return 0.0;
    }
    return std::max(0.0, kAutoContinueSec - elapsed_sec_);
}

double AdsCadenceController::relative_luminance(Rgb8 c) noexcept {
    return (0.2126 * linearize_channel(c.r))
         + (0.7152 * linearize_channel(c.g))
         + (0.0722 * linearize_channel(c.b));
}

double AdsCadenceController::contrast_ratio(Rgb8 a, Rgb8 b) noexcept {
    const double la = relative_luminance(a);
    const double lb = relative_luminance(b);
    const double hi = std::max(la, lb);
    const double lo = std::min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
}

std::pair<Rgb8, double> AdsCadenceController::choose_accessible_ink(Rgb8 bg) noexcept {
    const Rgb8 white{255, 255, 255};
    const Rgb8 charcoal{16, 18, 22};
    const double rw = contrast_ratio(bg, white);
    const double rd = contrast_ratio(bg, charcoal);
    return rw >= rd ? std::make_pair(white, rw) : std::make_pair(charcoal, rd);
}

} // namespace pra::ai::ads
