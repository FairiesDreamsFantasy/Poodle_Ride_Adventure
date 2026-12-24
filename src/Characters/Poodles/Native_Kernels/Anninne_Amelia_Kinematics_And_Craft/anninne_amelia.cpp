// SPDX-License-Identifier: GPL-3.0-or-later
#include "anninne_amelia.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::anninne {

namespace {

CharmDiamondVertices buildHorizontalDiamond(double halfWidth, double halfHeight, double rollRad) {
    const double c = std::cos(rollRad);
    const double s = std::sin(rollRad);
    const std::array<double, 4> rx{halfWidth, 0.0, -halfWidth, 0.0};
    const std::array<double, 4> ry{0.0, halfHeight, 0.0, -halfHeight};
    CharmDiamondVertices out{};
    for (std::size_t i = 0; i < 4; ++i) {
        out.x[i] = rx[i] * c - ry[i] * s;
        out.y[i] = rx[i] * s + ry[i] * c;
    }
    return out;
}

} // namespace

AnninneFrameSnapshot AnninneCraftKernel::evaluate(
    double dtMs,
    double riderLeanYOffset,
    double windVelocity,
    double cosViewAngle,
    bool galloping
) {
    const double periodMs = galloping ? kGallopPeriodMs : 1200.0;
    phaseNorm_ = std::fmod(phaseNorm_ + std::max(0.0, dtMs) / periodMs, 1.0);
    const std::uint32_t beat = phaseNorm_ >= (2.0 / 3.0) ? 3u : (phaseNorm_ >= (1.0 / 3.0) ? 2u : 1u);

    poodleY_ = galloping
        ? 3.15 * (0.70 * std::sin(2.0 * std::numbers::pi * phaseNorm_)
                + 0.30 * std::sin(6.0 * std::numbers::pi * phaseNorm_))
        : 0.42 * std::sin(2.0 * std::numbers::pi * phaseNorm_);
    headY_ = poodleY_;
    tailDeg_ = kTailStanceDeg;

    const double phaseRad = 2.0 * std::numbers::pi * phaseNorm_;
    const double u = 0.78;
    const double hairWave = (u * u) * (0.45 + 0.12 * std::abs(windVelocity))
        * (std::sin(5.0 * std::numbers::pi * u - phaseRad)
           + 0.48 * std::sin(10.0 * std::numbers::pi * u - 1.4 * phaseRad + 0.35));

    const double stance = phaseNorm_ <= 0.52 ? std::sin(std::numbers::pi * (phaseNorm_ / 0.52)) : 0.0;
    const double ndh = std::clamp(cosViewAngle, 0.0, 1.0);

    return AnninneFrameSnapshot{
        .poodleYOffset = poodleY_,
        .riderLeanYOffset = riderLeanYOffset,
        .headYOffset = headY_,
        .tailAngleDeg = tailDeg_,
        .wavyHairTipOffset = hairWave,
        .pawPadPressure = stance,
        .skinTanSpecular = 0.28 + 0.62 * std::pow(ndh, 12.0),
        .noseMirrorRadiance = 0.045 + 0.955 * std::pow(ndh, 28.0),
        .beat123 = beat,
        .diamondCharm = buildHorizontalDiamond(6.5, 4.0, 0.04 * std::sin(2.0 * phaseRad))
    };
}

bool AnninneCraftKernel::headStabilityInvariantOk(double eps) const noexcept {
    return std::abs(headY_ - poodleY_) <= eps;
}

bool AnninneCraftKernel::tailStanceInvariantOk(double eps) const noexcept {
    return std::abs(tailDeg_ - kTailStanceDeg) <= eps;
}

} // namespace pra::poodles::anninne
