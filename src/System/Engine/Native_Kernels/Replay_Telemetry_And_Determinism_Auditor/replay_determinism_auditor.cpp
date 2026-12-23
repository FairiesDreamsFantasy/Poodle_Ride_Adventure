/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file replay_determinism_auditor.cpp
 * @brief C++20 wrapper for RLE replay tape and determinism hash auditor.
 */

#include "replay_determinism_auditor.hpp"

namespace pra::engine::determinism {

ReplayTape::ReplayTape(std::uint64_t seed) noexcept {
    pra_replay_init(&tape_, seed);
}

bool ReplayTape::record(std::uint32_t input_mask) noexcept {
    return pra_replay_record_frame(&tape_, input_mask) == PRA_REPLAY_ERR_OK;
}

std::optional<std::uint32_t> ReplayTape::sample(std::uint64_t frame_index) const noexcept {
    std::uint32_t mask = 0u;
    if (pra_replay_sample_frame(&tape_, frame_index, &mask) == PRA_REPLAY_ERR_OK) {
        return mask;
    }
    return std::nullopt;
}

double ReplayTape::compression_ratio() const noexcept {
    return pra_replay_compression_ratio(&tape_);
}

DeterminismAuditor::DeterminismAuditor(std::uint64_t seed) noexcept {
    pra_det_init(&aud_, seed);
}

std::uint64_t DeterminismAuditor::hash_frame(std::uint64_t tick, std::uint32_t area_id, std::uint32_t poodle_id,
                                             double x, double y, double z, double heading_deg) noexcept {
    return pra_det_hash_step(&aud_, tick, area_id, poodle_id, x, y, z, heading_deg);
}

FrameTimeWindow::FrameTimeWindow() noexcept {
    pra_framewin_init(&win_);
}

void FrameTimeWindow::push(double frame_ms, double target_ms) noexcept {
    pra_framewin_push(&win_, frame_ms, target_ms);
}

PraFrameStats FrameTimeWindow::stats() const noexcept {
    PraFrameStats st{};
    pra_framewin_compute_stats(&win_, &st);
    return st;
}

} // namespace pra::engine::determinism
