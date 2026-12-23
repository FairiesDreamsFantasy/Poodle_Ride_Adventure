// SPDX-License-Identifier: GPL-3.0-or-later
#include "abigay_biomechanics.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::abigay {

namespace {

double computeDryNoseMirror(double cosHalfAngle, double roughness) {
    const double ndh = std::clamp(cosHalfAngle, 0.0, 1.0);
    const double alpha = roughness * roughness;
    const double a2 = alpha * alpha;
    const double denom = (ndh * ndh) * (a2 - 1.0) + 1.0;
    const double ndf = a2 / (std::numbers::pi * denom * denom);
    const double fresnel = 0.042 + 0.958 * std::pow(1.0 - ndh, 5.0);
    return (ndf * fresnel) / (1.0 + ndf * 0.08);
}

double nyhabinghiContour(double phaseNorm, bool verySlow) {
    const double p = phaseNorm - std::floor(phaseNorm);
    const double sigma = verySlow ? 0.085 : 0.065;
    const double invTwoVar = 1.0 / (2.0 * sigma * sigma);
    const double b1 = std::exp(-std::pow(p - 0.0, 2.0) * invTwoVar);
    const double b2 = 0.72 * std::exp(-std::pow(p - 0.3125, 2.0) * invTwoVar);
    const double b3 = 0.90 * std::exp(-std::pow(p - 0.625, 2.0) * invTwoVar);
    return std::clamp(b1 + b2 + b3, 0.0, 1.0);
}

} // namespace

FrameMetrics AbigayBiomechanicsEngine::step(
    GaitMode mode,
    double dtMs,
    double riderLeanYOffset,
    double cosHalfAngle
) {
    double period = kGallopPeriodMs;
    if (mode == GaitMode::NyhabinghiSlow) period = 820.0;
    else if (mode == GaitMode::NyhabinghiVerySlow) period = 1180.0;
    else if (mode == GaitMode::Idle) period = 1600.0;

    const double safeDt = std::max(0.0, dtMs);
    phaseNorm_ = std::fmod(phaseNorm_ + safeDt / period, 1.0);

    std::uint32_t beat = 1u;
    double targetY = 0.0;
    if (mode == GaitMode::Gallop123) {
        if (phaseNorm_ >= (2.0 / 3.0)) beat = 3u;
        else if (phaseNorm_ >= (1.0 / 3.0)) beat = 2u;
        targetY = 3.25 * (0.68 * std::sin(2.0 * std::numbers::pi * phaseNorm_)
                        + 0.32 * std::sin(6.0 * std::numbers::pi * phaseNorm_ - 0.25));
    } else if (mode == GaitMode::NyhabinghiSlow || mode == GaitMode::NyhabinghiVerySlow) {
        const bool verySlow = (mode == GaitMode::NyhabinghiVerySlow);
        beat = static_cast<std::uint32_t>(std::floor(phaseNorm_ * 3.0)) + 1u;
        targetY = (verySlow ? 1.15 : 1.75) * nyhabinghiContour(phaseNorm_, verySlow);
    } else if (mode == GaitMode::JumpArc) {
        targetY = 5.0 * std::sin(std::numbers::pi * phaseNorm_);
    } else {
        targetY = 0.45 * std::sin(2.0 * std::numbers::pi * phaseNorm_);
    }

    const double dtSec = safeDt * 0.001;
    const double stiffness = 140.0;
    const double damping = 22.0;
    const double accel = stiffness * (targetY - lastPoodleY_) - damping * springVelocity_;
    springVelocity_ += accel * dtSec;
    lastPoodleY_ += springVelocity_ * dtSec;

    // Standardized Cranial Stability: head tracks poodle_y_offset strictly, independent of rider lean.
    lastHeadY_ = lastPoodleY_;

    return FrameMetrics{
        .poodleYOffset = lastPoodleY_,
        .riderLeanYOffset = riderLeanYOffset,
        .headYOffset = lastHeadY_,
        .noseMirrorRadiance = computeDryNoseMirror(cosHalfAngle, kDryNoseRoughness),
        .resonanceEnergy = 0.5 * springVelocity_ * springVelocity_,
        .beat123 = beat
    };
}

bool AbigayBiomechanicsEngine::headStabilityInvariantHolds(double tolerance) const noexcept {
    return std::abs(lastHeadY_ - lastPoodleY_) <= tolerance;
}

std::vector<double> AbigayBiomechanicsEngine::synthesizeBowWaveform(
    std::size_t sampleCount,
    double sampleRateHz,
    bool indoorEcho
) const {
    std::vector<double> out(sampleCount, 0.0);
    if (sampleCount == 0 || sampleRateHz <= 0.0) return out;

    for (std::size_t i = 0; i < sampleCount; ++i) {
        const double t = static_cast<double>(i) / sampleRateHz;
        const double env = std::exp(-t * 14.5) * (1.0 - std::exp(-t * 160.0));
        const double fm = 2.4 * std::sin(2.0 * std::numbers::pi * 148.0 * t);
        const double carrier = std::sin(2.0 * std::numbers::pi * 685.0 * t + fm);
        out[i] = kBarkMainGain * env * carrier;
    }

    if (indoorEcho) {
        const auto d1 = static_cast<std::size_t>(std::llround((kEchoPrimaryMs * 0.001) * sampleRateHz));
        const auto d2 = static_cast<std::size_t>(std::llround((kEchoSecondaryMs * 0.001) * sampleRateHz));
        for (std::size_t i = sampleCount; i-- > 0;) {
            double echoSample = out[i];
            if (i >= d1) echoSample += 0.34 * out[i - d1];
            if (i >= d2) echoSample += 0.18 * out[i - d2];
            out[i] = std::clamp(echoSample, -0.98, 0.98);
        }
    }
    return out;
}

} // namespace pra::poodles::abigay
