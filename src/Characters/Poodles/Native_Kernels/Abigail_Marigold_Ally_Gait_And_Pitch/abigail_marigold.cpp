// SPDX-License-Identifier: GPL-3.0-or-later
#include "abigail_marigold.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::abigail {

AbigailFrame AbigailMarigoldKernel::step(
    double dtMs,
    double riderLeanY,
    double lightDotN,
    double cosViewAngle,
    bool galloping
) noexcept {
    (void)riderLeanY;
    const double periodMs = galloping ? kGallopPeriodMs : 1120.0;
    phaseNorm_ = std::fmod(phaseNorm_ + std::max(0.0, dtMs) / periodMs, 1.0);
    const std::uint32_t beat = phaseNorm_ >= (2.0 / 3.0) ? 3u : (phaseNorm_ >= (1.0 / 3.0) ? 2u : 1u);

    poodleY_ = galloping
        ? 3.05 * (0.65 * std::sin(2.0 * std::numbers::pi * phaseNorm_)
                + 0.35 * std::sin(6.0 * std::numbers::pi * phaseNorm_ - 0.15))
        : 0.40 * std::sin(2.0 * std::numbers::pi * phaseNorm_);
    headY_ = poodleY_;

    const double nl = std::clamp(lightDotN, 0.0, 1.0);
    const double hl = std::pow(0.5 * nl + 0.5, 2.0);
    const double shade = std::clamp((1.0 - 0.28 * 0.45) * hl, 0.18, 1.0);
    const double ndh = std::clamp(cosViewAngle, 0.0, 1.0);

    return AbigailFrame{
        .poodleYOffset = poodleY_,
        .headYOffset = headY_,
        .slenderWidthRatio = kSlenderHeadAspect,
        .coatShading = shade,
        .noseMirrorRadiance = 0.044 + 0.956 * std::pow(ndh, 28.0),
        .beat123 = beat
    };
}

bool AbigailMarigoldKernel::headStabilityInvariantOk(double eps) const noexcept {
    return std::abs(headY_ - poodleY_) <= eps;
}

} // namespace pra::poodles::abigail
