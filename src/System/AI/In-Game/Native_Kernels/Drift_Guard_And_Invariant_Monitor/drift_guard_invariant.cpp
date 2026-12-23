// SPDX-License-Identifier: GPL-3.0-or-later
#include "drift_guard_invariant.hpp"

#include <algorithm>
#include <array>
#include <bit>
#include <cmath>
#include <tuple>
#include <utility>

namespace pra::ai::drift_guard {

namespace {
[[nodiscard]] double rel_error(double actual, double expected) noexcept {
    if (!std::isfinite(actual) || !std::isfinite(expected)) {
        return 1.0;
    }
    const double denom = std::fabs(expected) > 1e-12 ? std::fabs(expected) : 1.0;
    return std::fabs(actual - expected) / denom;
}
} // namespace

CusumDetector::CusumDetector(double target, double allowance_k, double threshold_h) noexcept
    : target_(std::isfinite(target) ? target : 0.0),
      allowance_k_((std::isfinite(allowance_k) && allowance_k >= 0.0) ? allowance_k : 0.5),
      threshold_h_((std::isfinite(threshold_h) && threshold_h > 0.0) ? threshold_h : 5.0) {}

void CusumDetector::reset() noexcept {
    s_pos_ = 0.0;
    s_neg_ = 0.0;
}

Severity CusumDetector::update(double sample) noexcept {
    if (!std::isfinite(sample)) {
        return Severity::Critical;
    }
    const double diff = sample - target_;
    s_pos_ = std::max(0.0, s_pos_ + diff - allowance_k_);
    s_neg_ = std::max(0.0, s_neg_ - diff - allowance_k_);
    ++count_;

    const double peak = std::max(s_pos_, s_neg_);
    if (peak >= threshold_h_) {
        ++alarms_;
        return Severity::Critical;
    }
    if (peak >= threshold_h_ * 0.70) return Severity::Warning;
    if (peak >= threshold_h_ * 0.40) return Severity::Watch;
    return Severity::None;
}

EwmaChart::EwmaChart(double lambda, double control_sigma) noexcept
    : lambda_(std::clamp(std::isfinite(lambda) ? lambda : 0.2, 0.01, 0.95)),
      control_sigma_(std::clamp(std::isfinite(control_sigma) ? control_sigma : 3.0, 1.0, 8.0)) {}

Severity EwmaChart::update(double sample, double& out_z_score) noexcept {
    if (!std::isfinite(sample)) {
        out_z_score = 0.0;
        return Severity::Critical;
    }
    if (!initialized_) {
        mean_ = sample;
        var_ema_ = 1e-6;
        count_ = 1;
        initialized_ = true;
        out_z_score = 0.0;
        return Severity::None;
    }

    const double residual = sample - mean_;
    const double sigma = std::sqrt(std::max(var_ema_, 1e-9));
    const double z = std::fabs(residual) / sigma;

    mean_ = lambda_ * sample + (1.0 - lambda_) * mean_;
    var_ema_ = std::max(1e-9, lambda_ * residual * residual + (1.0 - lambda_) * var_ema_);
    ++count_;
    out_z_score = z;

    if (count_ < 5) return Severity::None;
    if (z >= control_sigma_) return Severity::Critical;
    if (z >= control_sigma_ * 0.75) return Severity::Warning;
    if (z >= control_sigma_ * 0.50) return Severity::Watch;
    return Severity::None;
}

void WelfordTracker::push(double value) noexcept {
    if (!std::isfinite(value)) return;
    ++count_;
    const double delta = value - mean_;
    mean_ += delta / static_cast<double>(count_);
    const double delta2 = value - mean_;
    m2_ += delta * delta2;
    min_val_ = std::min(min_val_, value);
    max_val_ = std::max(max_val_, value);
}

double WelfordTracker::variance() const noexcept {
    if (count_ < 2) return 0.0;
    return m2_ / static_cast<double>(count_ - 1);
}

double WelfordTracker::stddev() const noexcept {
    const double v = variance();
    return v > 0.0 ? std::sqrt(v) : 0.0;
}

double WelfordTracker::zscore(double value) const noexcept {
    if (count_ < 2 || !std::isfinite(value)) return 0.0;
    const double sd = stddev();
    return sd >= 1e-12 ? (value - mean_) / sd : 0.0;
}

bool head_stability_ok(
    double head_y_offset,
    double poodle_y_offset,
    double rider_y_offset,
    double tolerance
) noexcept {
    (void)rider_y_offset;
    if (!std::isfinite(head_y_offset) || !std::isfinite(poodle_y_offset)) {
        return false;
    }
    const double tol = (std::isfinite(tolerance) && tolerance >= 0.0) ? tolerance : 1e-6;
    return std::fabs(head_y_offset - poodle_y_offset) <= tol;
}

InvariantAudit audit_invariants(const InvariantSnapshot& snap, double rel_tolerance) noexcept {
    InvariantAudit out{};
    const double tol = (std::isfinite(rel_tolerance) && rel_tolerance >= 0.0) ? rel_tolerance : 1e-6;

    const std::array<std::tuple<double, double, std::uint32_t>, 7> checks{{
        {snap.abigay_bark_gain, kAbigayBarkGain, ViolationFlags::BarkGain},
        {snap.std_a_pet_gain, kPetGainStdA, ViolationFlags::PetGain},
        {snap.abigail_pet_gain, kPetGainAbigail, ViolationFlags::PetGain},
        {snap.std_a_gallop_ms, kGallopMsStdA, ViolationFlags::GallopMs},
        {snap.std_aa_gallop_ms, kGallopMsStdAA, ViolationFlags::GallopMs},
        {snap.sky_ramp_width_ft, kSkyRampWidthFt, ViolationFlags::SkyRampWidth},
        {snap.anninne_tail_deg, kAnninneTailDeg, ViolationFlags::TailAngle},
    }};

    for (const auto& [actual, expected, flag] : checks) {
        const double err = rel_error(actual, expected);
        out.max_relative_error = std::max(out.max_relative_error, err);
        if (err > tol) {
            out.violation_mask |= flag;
        }
    }

    if (!head_stability_ok(snap.head_y_offset, snap.poodle_y_offset, snap.rider_y_offset, tol)) {
        out.violation_mask |= ViolationFlags::HeadStability;
    }
    if (!(std::isfinite(snap.hud_top_px) && std::isfinite(snap.canvas_top_px)
          && snap.hud_top_px < snap.canvas_top_px)) {
        out.violation_mask |= ViolationFlags::HudPlacement;
    }
    if (snap.start_level_id != kOfficialLevelZero) {
        out.violation_mask |= ViolationFlags::LevelZero;
    }

    out.violation_count = static_cast<std::uint32_t>(std::popcount(out.violation_mask));
    constexpr std::uint32_t kCriticalMask =
        ViolationFlags::HudPlacement | ViolationFlags::LevelZero | ViolationFlags::HeadStability;
    if (out.violation_count >= 2u || (out.violation_mask & kCriticalMask) != 0u) {
        out.severity = Severity::Critical;
    } else if (out.violation_count == 1u) {
        out.severity = Severity::Warning;
    }
    return out;
}

} // namespace pra::ai::drift_guard
