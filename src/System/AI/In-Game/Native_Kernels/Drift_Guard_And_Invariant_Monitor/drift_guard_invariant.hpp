// SPDX-License-Identifier: GPL-3.0-or-later
#ifndef PRA_AI_DRIFT_GUARD_INVARIANT_HPP
#define PRA_AI_DRIFT_GUARD_INVARIANT_HPP

#include <cstdint>
#include <limits>

namespace pra::ai::drift_guard {

inline constexpr double kAbigayBarkGain = 0.5125;
inline constexpr double kPetGainStdA = 1.040;
inline constexpr double kPetGainAbigail = 1.050;
inline constexpr double kGallopMsStdA = 400.0;
inline constexpr double kGallopMsStdAA = 300.0;
inline constexpr double kSkyRampWidthFt = 19.5;
inline constexpr double kAnninneTailDeg = 45.0;
inline constexpr std::uint32_t kOfficialLevelZero = 0u;

enum class Severity : std::uint8_t {
    None = 0,
    Watch = 1,
    Warning = 2,
    Critical = 3
};

struct ViolationFlags {
    static constexpr std::uint32_t BarkGain = 1u << 0;
    static constexpr std::uint32_t PetGain = 1u << 1;
    static constexpr std::uint32_t GallopMs = 1u << 2;
    static constexpr std::uint32_t SkyRampWidth = 1u << 3;
    static constexpr std::uint32_t HeadStability = 1u << 4;
    static constexpr std::uint32_t HudPlacement = 1u << 5;
    static constexpr std::uint32_t LevelZero = 1u << 6;
    static constexpr std::uint32_t TailAngle = 1u << 7;
};

class CusumDetector {
public:
    explicit CusumDetector(double target = 0.0, double allowance_k = 0.5, double threshold_h = 5.0) noexcept;
    [[nodiscard]] Severity update(double sample) noexcept;
    void reset() noexcept;

    [[nodiscard]] double positive_sum() const noexcept { return s_pos_; }
    [[nodiscard]] double negative_sum() const noexcept { return s_neg_; }
    [[nodiscard]] std::uint32_t alarm_count() const noexcept { return alarms_; }

private:
    double target_{0.0};
    double allowance_k_{0.5};
    double threshold_h_{5.0};
    double s_pos_{0.0};
    double s_neg_{0.0};
    std::uint64_t count_{0};
    std::uint32_t alarms_{0};
};

class EwmaChart {
public:
    explicit EwmaChart(double lambda = 0.2, double control_sigma = 3.0) noexcept;
    [[nodiscard]] Severity update(double sample, double& out_z_score) noexcept;

    [[nodiscard]] double mean() const noexcept { return mean_; }
    [[nodiscard]] double variance_ema() const noexcept { return var_ema_; }

private:
    double lambda_{0.2};
    double control_sigma_{3.0};
    double mean_{0.0};
    double var_ema_{1e-6};
    std::uint64_t count_{0};
    bool initialized_{false};
};

class WelfordTracker {
public:
    void push(double value) noexcept;
    [[nodiscard]] double mean() const noexcept { return mean_; }
    [[nodiscard]] double variance() const noexcept;
    [[nodiscard]] double stddev() const noexcept;
    [[nodiscard]] double zscore(double value) const noexcept;
    [[nodiscard]] std::uint64_t count() const noexcept { return count_; }

private:
    std::uint64_t count_{0};
    double mean_{0.0};
    double m2_{0.0};
    double min_val_{std::numeric_limits<double>::max()};
    double max_val_{std::numeric_limits<double>::lowest()};
};

struct InvariantSnapshot {
    double abigay_bark_gain{kAbigayBarkGain};
    double std_a_pet_gain{kPetGainStdA};
    double abigail_pet_gain{kPetGainAbigail};
    double std_a_gallop_ms{kGallopMsStdA};
    double std_aa_gallop_ms{kGallopMsStdAA};
    double sky_ramp_width_ft{kSkyRampWidthFt};
    double anninne_tail_deg{kAnninneTailDeg};
    double head_y_offset{0.0};
    double poodle_y_offset{0.0};
    double rider_y_offset{0.0};
    double hud_top_px{0.0};
    double canvas_top_px{64.0};
    std::uint32_t start_level_id{kOfficialLevelZero};
};

struct InvariantAudit {
    std::uint32_t violation_mask{0};
    std::uint32_t violation_count{0};
    Severity severity{Severity::None};
    double max_relative_error{0.0};
};

[[nodiscard]] bool head_stability_ok(
    double head_y_offset,
    double poodle_y_offset,
    double rider_y_offset,
    double tolerance = 1e-6
) noexcept;

[[nodiscard]] InvariantAudit audit_invariants(
    const InvariantSnapshot& snap,
    double rel_tolerance = 1e-6
) noexcept;

} // namespace pra::ai::drift_guard

#endif // PRA_AI_DRIFT_GUARD_INVARIANT_HPP
