/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file replay_determinism_auditor.hpp
 * @brief C++20 RLE replay recorder, determinism hash verifier, and frame analyzer.
 */

#ifndef PRA_ENGINE_REPLAY_DETERMINISM_AUDITOR_HPP
#define PRA_ENGINE_REPLAY_DETERMINISM_AUDITOR_HPP

#include <cstdint>
#include <optional>
#include "replay_determinism_auditor.h"

namespace pra::engine::determinism {

class ReplayTape {
public:
    explicit ReplayTape(std::uint64_t seed = 0xC0FFEEULL) noexcept;
    bool record(std::uint32_t input_mask) noexcept;
    std::optional<std::uint32_t> sample(std::uint64_t frame_index) const noexcept;
    double compression_ratio() const noexcept;
    std::uint64_t total_frames() const noexcept { return tape_.total_frames; }

private:
    PraReplayTape tape_{};
};

class DeterminismAuditor {
public:
    explicit DeterminismAuditor(std::uint64_t seed = 0xC0FFEEULL) noexcept;
    std::uint64_t hash_frame(std::uint64_t tick, std::uint32_t area_id, std::uint32_t poodle_id,
                             double x, double y, double z, double heading_deg) noexcept;
    std::uint64_t digest() const noexcept { return aud_.rolling_state_hash; }

private:
    PraDeterminismAuditor aud_{};
};

class FrameTimeWindow {
public:
    FrameTimeWindow() noexcept;
    void push(double frame_ms, double target_ms = 16.6667) noexcept;
    PraFrameStats stats() const noexcept;

private:
    PraFrameWindow win_{};
};

} // namespace pra::engine::determinism

#endif /* PRA_ENGINE_REPLAY_DETERMINISM_AUDITOR_HPP */
