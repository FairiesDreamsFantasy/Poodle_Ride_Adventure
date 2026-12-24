/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file audio_scene_sync_clock.cpp
 * @brief C++20 wrapper for audio-visual footstep & landing synchronization.
 */

#include "audio_scene_sync_clock.hpp"

namespace pra::engine::audiosync {

FootstepAudioClock::FootstepAudioClock(std::uint32_t poodle_id) noexcept {
    valid_ = (pra_sync_clock_init(&clk_, poodle_id) == PRA_SYNC_ERR_OK);
}

void FootstepAudioClock::invalidate() noexcept {
    if (valid_) pra_sync_clock_invalidate(&clk_);
}

void FootstepAudioClock::set_paused(bool paused) noexcept {
    if (valid_) pra_sync_clock_set_paused(&clk_, paused ? 1 : 0);
}

std::optional<PraScheduledAudioTrigger> FootstepAudioClock::advance(std::uint32_t gait_mode,
                                                                    std::uint32_t surface_id,
                                                                    double audio_now_sec,
                                                                    double dt_ms) noexcept {
    if (!valid_) return std::nullopt;
    PraScheduledAudioTrigger out{};
    if (pra_sync_clock_advance(&clk_, gait_mode, surface_id, audio_now_sec, dt_ms, &out) == PRA_SYNC_ERR_OK && out.triggered) {
        return out;
    }
    return std::nullopt;
}

std::optional<PraScheduledAudioTrigger> FootstepAudioClock::build_landing(std::uint64_t expected_token,
                                                                          std::uint32_t surface_id,
                                                                          double impact_vz_fps,
                                                                          double audio_now_sec) const noexcept {
    if (!valid_) return std::nullopt;
    PraScheduledAudioTrigger out{};
    if (pra_sync_build_landing_trigger(&clk_, expected_token, surface_id, impact_vz_fps, audio_now_sec, &out) == PRA_SYNC_ERR_OK) {
        return out;
    }
    return std::nullopt;
}

} // namespace pra::engine::audiosync
