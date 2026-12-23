/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (C++20 Header)
 */
#ifndef PRA_AI_HW_VIRTUALIZATION_HPP
#define PRA_AI_HW_VIRTUALIZATION_HPP

#include <cstdint>

namespace pra::ai::hw {

enum class MemoryTier : std::uint8_t {
    Nominal = 0,
    Elevated = 1,
    High = 2,
    Critical = 3
};

enum class TaskClass : std::uint8_t {
    CriticalRender = 0,
    AudioDsp = 1,
    GameplayAi = 2,
    PrefetchChunk = 3,
    TelemetryGc = 4
};

struct VirtualizationSnapshot {
    bool bios_virt_enabled{true};
    std::uint32_t logical_cpus{1u};
    double ram_used_mb{0.0};
    double ram_budget_mb{256.0};
    double ram_utilization{0.0};
    MemoryTier mem_tier{MemoryTier::Nominal};
    double remaining_frame_ms{16.6666667};
    bool defer_non_essential{false};
    bool trigger_lru_trim{false};
};

struct SliceAdmission {
    bool admitted{false};
    double allocated_slice_ms{0.0};
    double remaining_after_ms{0.0};
};

class FramePacingVirtualizer {
public:
    static constexpr double kDefaultFrameBudgetMs = 16.6666667;
    static constexpr double kJetsamSoftRatio = 0.72;
    static constexpr double kJetsamHardRatio = 0.88;

    explicit FramePacingVirtualizer(double target_frame_ms = kDefaultFrameBudgetMs) noexcept;

    void record_frame(double frame_ms) noexcept;
    [[nodiscard]] std::uint64_t sample_count() const noexcept { return sample_count_; }
    [[nodiscard]] double mean_ms() const noexcept { return mean_ms_; }
    [[nodiscard]] double variance_ms2() const noexcept;
    [[nodiscard]] double stddev_ms() const noexcept;
    [[nodiscard]] std::uint32_t stutter_spikes() const noexcept { return stutter_spikes_; }
    [[nodiscard]] double stability_score() const noexcept;

    [[nodiscard]] static MemoryTier classify_ram_tier(double used_mb, double budget_mb) noexcept;
    [[nodiscard]] static VirtualizationSnapshot evaluate_virtualization(
        bool bios_virt_enabled,
        std::uint32_t logical_cpus,
        double ram_used_mb,
        double ram_budget_mb,
        double elapsed_frame_ms,
        double target_frame_ms = kDefaultFrameBudgetMs
    ) noexcept;
    [[nodiscard]] static SliceAdmission admit_task_slice(
        const VirtualizationSnapshot& snap,
        TaskClass task_class,
        double estimated_cost_ms
    ) noexcept;
    [[nodiscard]] static double recommended_gc_cooldown_ms(MemoryTier tier, double stddev_ms) noexcept;

private:
    std::uint64_t sample_count_{0u};
    double mean_ms_{0.0};
    double m2_{0.0};
    double min_ms_{1e9};
    double max_ms_{0.0};
    std::uint32_t stutter_spikes_{0u};
    double target_frame_ms_;
};

}  // namespace pra::ai::hw

#endif  // PRA_AI_HW_VIRTUALIZATION_HPP
