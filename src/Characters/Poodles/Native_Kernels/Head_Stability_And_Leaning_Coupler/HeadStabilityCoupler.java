// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.headcoupler;

public final class HeadStabilityCoupler {
    public static final double MAX_LEAN_RAD = 0.6632251157578452;
    public static final double COLLAR_STIFFNESS = 185.0;
    public static final double COLLAR_DAMPING = 24.5;

    public record Solution(
        double poodleYOffset,
        double riderLeanYOffset,
        double headYOffset,
        double cervicalPitchCompRad,
        double collarTensionN
    ) {
        public boolean isHeadInvariantLocked() {
            return Math.abs(headYOffset - poodleYOffset) <= 1e-12;
        }
    }

    public static Solution solve(
        double poodleYOffset,
        double riderLeanAngleRad,
        double riderMassKg,
        double gallopAccelMps2
    ) {
        double theta = Math.max(0.0, Math.min(MAX_LEAN_RAD, riderLeanAngleRad));
        double mass = Math.max(12.0, riderMassKg);
        double riderDrop = -0.48 * (1.0 - Math.cos(theta)) * (1.0 + 0.002 * mass);
        double gripExt = theta / MAX_LEAN_RAD;
        double tension = Math.max(0.0,
            COLLAR_STIFFNESS * (0.12 * gripExt)
                + COLLAR_DAMPING * (0.05 * Math.sin(theta))
                + 14.0 * Math.abs(gallopAccelMps2) * Math.sin(theta));
        return new Solution(poodleYOffset, poodleYOffset + riderDrop, poodleYOffset, -theta * 0.65, tension);
    }
}
