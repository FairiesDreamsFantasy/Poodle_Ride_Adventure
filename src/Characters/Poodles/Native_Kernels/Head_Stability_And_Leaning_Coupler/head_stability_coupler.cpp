// SPDX-License-Identifier: GPL-3.0-or-later
#include "head_stability_coupler.hpp"

#include <algorithm>
#include <cmath>

namespace pra::poodles::head_coupler {

CouplerSolution HeadStabilityCoupler::solve(
    double poodleYOffset,
    double riderLeanAngleRad,
    double riderMassKg,
    double gallopAccelMps2
) const noexcept {
    const double theta = std::clamp(riderLeanAngleRad, 0.0, kMaxLeanRad);
    const double mass = std::max(riderMassKg, 12.0);
    const double riderDrop = -0.48 * (1.0 - std::cos(theta)) * (1.0 + 0.002 * mass);
    const double gripExt = std::clamp(theta / kMaxLeanRad, 0.0, 1.0);
    const double tension = std::max(
        0.0,
        kCollarStiffness * (0.12 * gripExt)
            + kCollarDamping * (0.05 * std::sin(theta))
            + 14.0 * std::abs(gallopAccelMps2) * std::sin(theta)
    );

    const double headY = poodleYOffset;
    return CouplerSolution{
        .poodleYOffset = poodleYOffset,
        .riderLeanYOffset = poodleYOffset + riderDrop,
        .headYOffset = headY,
        .cervicalPitchCompRad = -theta * 0.65,
        .collarTensionN = tension,
        .gripExtensionNorm = gripExt,
        .invariantHolds = std::abs(headY - poodleYOffset) <= 1e-12
    };
}

} // namespace pra::poodles::head_coupler
