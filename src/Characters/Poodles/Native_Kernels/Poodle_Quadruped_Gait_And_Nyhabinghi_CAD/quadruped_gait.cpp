// SPDX-License-Identifier: GPL-3.0-or-later
#include "quadruped_gait.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::gait {

namespace {

double wrapPhase(double x) noexcept {
    const double r = std::fmod(x, 1.0);
    return r < 0.0 ? r + 1.0 : r;
}

PawContact evalPaw(double localPhase, double duty, double bw, double speed) noexcept {
    const double p = wrapPhase(localPhase);
    if (p < duty) {
        const double u = p / duty;
        return PawContact{
            .inStance = true,
            .verticalForceN = (bw * (0.55 / duty)) * std::sin(std::numbers::pi * u),
            .propulsiveShearN = (0.18 * bw * (0.5 + 0.1 * speed)) * (-std::sin(2.0 * std::numbers::pi * u)),
            .swingClearanceCm = 0.0
        };
    }
    const double su = (p - duty) / (1.0 - duty);
    return PawContact{
        .inStance = false,
        .verticalForceN = 0.0,
        .propulsiveShearN = 0.0,
        .swingClearanceCm = 6.2 * std::sin(std::numbers::pi * su)
    };
}

} // namespace

QuadrupedGaitSolver::QuadrupedGaitSolver(GaitStandard stdMode, double massKg) noexcept
    : stdMode_(stdMode), massKg_(std::max(massKg, 2.0)) {}

double QuadrupedGaitSolver::nyhabinghiGroove(double phaseNorm, bool verySlow) noexcept {
    const double p = wrapPhase(phaseNorm);
    const double w = verySlow ? 0.085 : 0.065;
    const double inv2 = 1.0 / (2.0 * w * w);
    const double a1 = std::exp(-(p * p) * inv2);
    const double a2 = 0.72 * std::exp(-std::pow(p - 0.3125, 2.0) * inv2);
    const double a3 = 0.90 * std::exp(-std::pow(p - 0.6250, 2.0) * inv2);
    return std::min(1.0, a1 + a2 + a3);
}

QuadrupedFrame QuadrupedGaitSolver::advance(GaitRegime regime, double dtMs, double forwardSpeedMps) noexcept {
    double period = 1600.0;
    if (regime == GaitRegime::NyhabinghiVerySlow) period = kNyhabinghiVerySlowMs;
    else if (regime == GaitRegime::NyhabinghiSlow) period = kNyhabinghiSlowMs;
    else if (regime == GaitRegime::Gallop123) {
        period = (stdMode_ == GaitStandard::StandardAA_300ms) ? kGallopStdAAMs : kGallopStdAMs;
    }

    phaseNorm_ = wrapPhase(phaseNorm_ + std::max(0.0, dtMs) / period);
    const auto unit16 = static_cast<std::uint32_t>(std::floor(phaseNorm_ * kStepDivisions)) & 15u;
    const auto beat = phaseNorm_ >= (2.0 / 3.0) ? 3u : (phaseNorm_ >= (1.0 / 3.0) ? 2u : 1u);

    double duty = 0.99;
    double poodleY = 0.40 * std::sin(2.0 * std::numbers::pi * phaseNorm_);
    double oLf = 0.0, oRf = 0.5, oLh = 0.25, oRh = 0.75;
    if (regime == GaitRegime::Gallop123) {
        duty = 0.34;
        oLh = 0.00; oRh = 0.14; oLf = 0.3333; oRf = 0.54;
        poodleY = 3.20 * (0.68 * std::sin(2.0 * std::numbers::pi * phaseNorm_)
                        + 0.32 * std::sin(6.0 * std::numbers::pi * phaseNorm_ - 0.22));
    } else if (regime == GaitRegime::NyhabinghiSlow || regime == GaitRegime::NyhabinghiVerySlow) {
        const bool vs = (regime == GaitRegime::NyhabinghiVerySlow);
        duty = vs ? 0.80 : 0.72;
        poodleY = (vs ? 1.15 : 1.75) * nyhabinghiGroove(phaseNorm_, vs);
    }

    const double bw = massKg_ * 9.80665;
    const auto lf = evalPaw(phaseNorm_ - oLf, duty, bw, forwardSpeedMps);
    const auto rf = evalPaw(phaseNorm_ - oRf, duty, bw, forwardSpeedMps);
    const auto lh = evalPaw(phaseNorm_ - oLh, duty, bw, forwardSpeedMps);
    const auto rh = evalPaw(phaseNorm_ - oRh, duty, bw, forwardSpeedMps);
    const int stances = static_cast<int>(lf.inStance) + static_cast<int>(rf.inStance)
                      + static_cast<int>(lh.inStance) + static_cast<int>(rh.inStance);
    const double totalV = lf.verticalForceN + rf.verticalForceN + lh.verticalForceN + rh.verticalForceN;

    return QuadrupedFrame{
        .masterPhaseNorm = phaseNorm_,
        .stepUnit16 = unit16,
        .beat123 = beat,
        .poodleYOffset = poodleY,
        .headYOffset = poodleY,
        .zmpMarginCm = 4.5 + 3.8 * static_cast<double>(stances),
        .stridePowerWatts = std::abs(forwardSpeedMps) * totalV * 0.12,
        .lf = lf, .rf = rf, .lh = lh, .rh = rh
    };
}

} // namespace pra::poodles::gait
