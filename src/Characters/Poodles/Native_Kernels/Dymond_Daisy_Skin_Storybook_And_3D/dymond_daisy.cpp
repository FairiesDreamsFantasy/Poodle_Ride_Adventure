// SPDX-License-Identifier: GPL-3.0-or-later
#include "dymond_daisy.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::dymond {

namespace {

double srgbToLinear(double c) noexcept {
    const double x = std::clamp(c, 0.0, 1.0);
    return x <= 0.04045 ? x / 12.92 : std::pow((x + 0.055) / 1.055, 2.4);
}

double linearToSrgb(double l) noexcept {
    const double x = std::clamp(l, 0.0, 1.0);
    return x <= 0.0031308 ? 12.92 * x : 1.055 * std::pow(x, 1.0 / 2.4) - 0.055;
}

} // namespace

DymondStorybookAndSkinKernel::DymondStorybookAndSkinKernel(std::uint32_t initialPoodleId) noexcept
    : currentPoodleId_(initialPoodleId), savedPriorId_(initialPoodleId) {}

SrgbColor DymondStorybookAndSkinKernel::applyPeachYellowUndertone(SrgbColor peach) noexcept {
    constexpr double w = kYellowUndertoneWeight;
    const double yr = srgbToLinear(248.0 / 255.0);
    const double yg = srgbToLinear(224.0 / 255.0);
    const double yb = srgbToLinear(140.0 / 255.0);

    return SrgbColor{
        .r = linearToSrgb((1.0 - w) * srgbToLinear(peach.r) + w * yr),
        .g = linearToSrgb((1.0 - w) * srgbToLinear(peach.g) + w * yg),
        .b = linearToSrgb((1.0 - w) * srgbToLinear(peach.b) + w * yb)
    };
}

void DymondStorybookAndSkinKernel::transitionZone(StorybookZone target) noexcept {
    if (target == StorybookZone::DecisionZone) {
        zone_ = StorybookZone::DecisionZone;
        return;
    }
    if (target == StorybookZone::StorybookCourse) {
        if (!autoSwitched_ && currentPoodleId_ != kDymondId) {
            savedPriorId_ = currentPoodleId_;
            currentPoodleId_ = kDymondId;
            autoSwitched_ = true;
        }
        zone_ = StorybookZone::StorybookCourse;
        return;
    }
    if (target == StorybookZone::WandasWarpHouse) {
        if (autoSwitched_) {
            currentPoodleId_ = savedPriorId_;
            autoSwitched_ = false;
        }
        zone_ = StorybookZone::WandasWarpHouse;
    }
}

void DymondStorybookAndSkinKernel::stepHeadKinetics(double phaseNorm, double riderLeanY) noexcept {
    (void)riderLeanY;
    const double p = phaseNorm - std::floor(phaseNorm);
    poodleY_ = 2.85 * (0.72 * std::sin(2.0 * std::numbers::pi * p) + 0.28 * std::cos(4.0 * std::numbers::pi * p));
    headY_ = poodleY_;
}

bool DymondStorybookAndSkinKernel::headStabilityInvariantOk(double eps) const noexcept {
    return std::abs(headY_ - poodleY_) <= eps;
}

} // namespace pra::poodles::dymond
