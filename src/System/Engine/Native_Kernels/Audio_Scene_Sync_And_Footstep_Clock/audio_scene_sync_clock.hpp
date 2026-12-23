/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file audio_scene_sync_clock.hpp
 * @brief C++20 audio-visual footstep clock & landing trigger guard.
 */

#ifndef PRA_ENGINE_AUDIO_SCENE_SYNC_CLOCK_HPP
#define PRA_ENGINE_AUDIO_SCENE_SYNC_CLOCK_HPP

#include <cstdint>
#include <optional>
#include "audio_scene_sync_clock.h"

namespace pra::engine::audiosync {

class FootstepAudioClock {
public:
    explicit FootstepAudioClock(std::uint32_t poodle_id) noexcept;

    bool valid() const noexcept { return valid_; }
    void invalidate() noexcept;
    void set_paused(bool paused) noexcept;
    std::uint64_t token() const noexcept { return clk_.cancellation_token; }

    std::optional<PraScheduledAudioTrigger> advance(std::uint32_t gait_mode,
                                                    std::uint32_t surface_id,
                                                    double audio_now_sec,
                                                    double dt_ms) noexcept;

    std::optional<PraScheduledAudioTrigger> build_landing(std::uint64_t expected_token,
                                                          std::uint32_t surface_id,
                                                          double impact_vz_fps,
                                                          double audio_now_sec) const noexcept;

private:
    PraFootstepClock clk_{};
    bool valid_{false};
};

} // namespace pra::engine::audiosync

#endif /* PRA_ENGINE_AUDIO_SCENE_SYNC_CLOCK_HPP */
