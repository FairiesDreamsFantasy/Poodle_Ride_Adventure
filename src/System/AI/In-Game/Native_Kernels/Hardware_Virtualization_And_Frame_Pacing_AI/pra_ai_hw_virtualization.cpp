/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (C++20)
 */
#include "pra_ai_hw_virtualization.hpp"

#include <algorithm>
#include <cmath>

namespace pra::ai::hw {

FramePacingVirtualizer::FramePacingVirtualizer(double target_frame_ms) noexcept
    : target_frame_ms_(target_frame_ms > 1.0 ? target_frame_ms : kDefaultFrameBudgetMs) {}

void FramePacingVirtualizer::record_frame(double frame_ms) noexcept {
    if (frame_ms <= 0.0) return;
    ++sample_count_;
    const double delta = frame_ms - mean_ms_;
    mean_ms_ += delta / static_cast<double>(sample_count_);
    const double delta2 = frame_ms - mean_ms_;
    m2_ += delta * delta2;
    min_ms_ = std::min(min_ms_, frame_ms);
    max_ms_ = std::max(max_ms_, frame_ms);
    if (frame_ms > 1.5 * target_frame_ms_) {
        ++stutter_spikes_;
    }
}

double FramePacingVirtualizer::variance_ms2() const noexcept {
    return (sample_count_ < 2u) ? 0.0 : (m2_ / static_cast<double>(sample_count_ - 1u));
}

double FramePacingVirtualizer::stddev_ms() const noexcept {
    const double v = variance_ms2();
    return (v > 0.0) ? std::sqrt(v) : 0.0;
}

double FramePacingVirtualizer::stability_score() const noexcept {
    if (sample_count_ == 0u) return 1.0;
    const double jitter_penalty = stddev_ms() / target_frame_ms_;
    const double spike_ratio = static_cast<double>(stutter_spikes_) / static_cast<double>(sample_count_);
    return std::clamp(1.0 - 0.65 * jitter_penalty - 1.50 * spike_ratio, 0.0, 1.0);
}

MemoryTier FramePacingVirtualizer::classify_ram_tier(double used_mb, double budget_mb) noexcept {
    if (budget_mb <= 1.0) return MemoryTier::Critical;
    const double ratio = std::max(0.0, used_mb) / budget_mb;
    if (ratio >= kJetsamHardRatio) return MemoryTier::Critical;
    if (ratio >= kJetsamSoftRatio) return MemoryTier::High;
    if (ratio >= 0.55) return MemoryTier::Elevated;
    return MemoryTier::Nominal;
}

VirtualizationSnapshot FramePacingVirtualizer::evaluate_virtualization(
    bool bios_virt_enabled,
    std::uint32_t logical_cpus,
    double ram_used_mb,
    double ram_budget_mb,
    double elapsed_frame_ms,
    double target_frame_ms
) noexcept {
    const double safe_budget = ram_budget_mb > 1.0 ? ram_budget_mb : 256.0;
    const double safe_used = std::max(0.0, ram_used_mb);
    const double safe_target = target_frame_ms > 1.0 ? target_frame_ms : kDefaultFrameBudgetMs;
    const double safe_elapsed = std::max(0.0, elapsed_frame_ms);
    const MemoryTier tier = classify_ram_tier(safe_used, safe_budget);
    const double remaining = std::max(0.0, safe_target - safe_elapsed);
    return VirtualizationSnapshot{
        bios_virt_enabled,
        logical_cpus == 0u ? 1u : logical_cpus,
        safe_used,
        safe_budget,
        safe_used / safe_budget,
        tier,
        remaining,
        (tier == MemoryTier::High || tier == MemoryTier::Critical || remaining < 2.5),
        (tier == MemoryTier::High || tier == MemoryTier::Critical)
    };
}

SliceAdmission FramePacingVirtualizer::admit_task_slice(
    const VirtualizationSnapshot& snap,
    TaskClass task_class,
    double estimated_cost_ms
) noexcept {
    if (estimated_cost_ms < 0.0) {
        return SliceAdmission{false, 0.0, snap.remaining_frame_ms};
    }
    if (task_class == TaskClass::CriticalRender || task_class == TaskClass::AudioDsp) {
        return SliceAdmission{true, estimated_cost_ms, std::max(0.0, snap.remaining_frame_ms - estimated_cost_ms)};
    }
    if (snap.mem_tier == MemoryTier::Critical &&
        (task_class == TaskClass::PrefetchChunk || task_class == TaskClass::TelemetryGc)) {
        return SliceAdmission{false, 0.0, snap.remaining_frame_ms};
    }
    if (task_class == TaskClass::GameplayAi) {
        if (estimated_cost_ms <= snap.remaining_frame_ms || snap.remaining_frame_ms >= 1.0) {
            const double slice = std::min(estimated_cost_ms, snap.remaining_frame_ms);
            return SliceAdmission{true, slice, snap.remaining_frame_ms - slice};
        }
        return SliceAdmission{false, 0.0, snap.remaining_frame_ms};
    }
    const double margin = (snap.logical_cpus <= 1u) ? 2.5 : 1.5;
    if (!snap.defer_non_essential && (estimated_cost_ms + margin) <= snap.remaining_frame_ms) {
        return SliceAdmission{true, estimated_cost_ms, snap.remaining_frame_ms - estimated_cost_ms};
    }
    return SliceAdmission{false, 0.0, snap.remaining_frame_ms};
}

double FramePacingVirtualizer::recommended_gc_cooldown_ms(MemoryTier tier, double stddev_ms) noexcept {
    const double sd = std::max(0.0, stddev_ms);
    double base_ms = 5000.0;
    switch (tier) {
        case MemoryTier::Nominal:  base_ms = 8000.0; break;
        case MemoryTier::Elevated: base_ms = 4000.0; break;
        case MemoryTier::High:     base_ms = 1500.0; break;
        case MemoryTier::Critical: base_ms =  350.0; break;
    }
    if (tier != MemoryTier::Critical && sd > 3.0) {
        base_ms *= (1.0 + 0.15 * std::min(sd - 3.0, 10.0));
    }
    return base_ms;
}

}  // namespace pra::ai::hw
