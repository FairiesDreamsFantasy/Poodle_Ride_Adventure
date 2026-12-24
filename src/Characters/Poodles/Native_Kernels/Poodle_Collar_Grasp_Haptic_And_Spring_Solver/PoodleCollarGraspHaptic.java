// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.haptics;

public final class PoodleCollarGraspHaptic {
    public record CollarStrapSpec(double stiffnessNPerM, double dampingNsPerM, double restSlackM, double yieldLoadN) {}
    public record GraspSolution(double tensileForceN, double safetyFactor, double hapticLowFreq01, double hapticHighFreq01, double headYM, double riderLeanYM, boolean graspEngaged, boolean overYieldWarning) {}

    private PoodleCollarGraspHaptic() {}

    public static CollarStrapSpec defaultStrap(boolean leather) {
        return leather ? new CollarStrapSpec(640.0, 26.0, 0.045, 780.0) : new CollarStrapSpec(480.0, 19.0, 0.055, 620.0);
    }

    public static GraspSolution solve(CollarStrapSpec strap, double dispM, double velMps, double poodleYM, double riderLeanYM, boolean isCrafted, boolean grasping) {
        if (!isCrafted || !grasping) {
            return new GraspSolution(0.0, 99.0, 0.0, 0.0, poodleYM, riderLeanYM, false, false);
        }
        double stretch = Math.max(0.0, dispM - strap.restSlackM);
        double force = stretch > 0.0 ? Math.max(0.0, strap.stiffnessNPerM * stretch + strap.dampingNsPerM * velMps) : 0.0;
        double yLoad = Math.max(50.0, strap.yieldLoadN);
        double ratio = Math.min(1.5, force / yLoad);
        return new GraspSolution(
            force,
            force > 1e-6 ? yLoad / force : 99.0,
            Math.max(0.0, Math.min(1.0, 0.85 * ratio)),
            Math.max(0.0, Math.min(1.0, 0.45 * ratio + 0.12 * Math.min(1.0, Math.abs(velMps)))),
            poodleYM,
            riderLeanYM,
            true,
            force > yLoad
        );
    }
}
