// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.kinematics;

public final class PoodleSpineSlopeIk {
    public static final double SKY_RAMP_WIDTH_FT = 19.5;

    public record TerrainSample(
        double groundFrontYM, double groundRearYM, double wheelbaseM,
        double poodleYM, double riderLeanYM, double riderLeanForwardRad,
        double xOffsetFt, boolean isSkyRampZone
    ) {}

    public record SpinePose(
        double shoulderYM, double hipYM, double midSpineYM,
        double bodyPitchRad, double neckCompensationRad, double headYM,
        double limbExtensionFlM, double limbExtensionRlM, boolean onSkyRamp
    ) {}

    private PoodleSpineSlopeIk() {}

    public static boolean isInsideSkyRamp(double xOffsetFt) {
        return Math.abs(xOffsetFt) <= 0.5 * SKY_RAMP_WIDTH_FT;
    }

    public static SpinePose solvePose(TerrainSample s, double nominalLegLenM) {
        double wb = Math.max(0.25, s.wheelbaseM);
        double leg = Math.max(0.18, nominalLegLenM);
        double pitch = Math.max(-0.68, Math.min(0.68, Math.atan2(s.groundFrontYM - s.groundRearYM, wb)));
        double midGround = 0.5 * (s.groundFrontYM + s.groundRearYM);
        double leanSag = 0.06 * Math.sin(Math.max(0.0, s.riderLeanForwardRad));
        double shoulderY = s.groundFrontYM + leg - 0.5 * leanSag;
        double hipY = s.groundRearYM + leg;
        return new SpinePose(
            shoulderY, hipY, midGround + leg - leanSag,
            pitch, -pitch, s.poodleYM,
            Math.max(0.10, shoulderY - s.groundFrontYM),
            Math.max(0.10, hipY - s.groundRearYM),
            s.isSkyRampZone && isInsideSkyRamp(s.xOffsetFt)
        );
    }

    public static double evalBezierY(SpinePose pose, double s01) {
        double s = Math.max(0.0, Math.min(1.0, s01));
        double u = 1.0 - s;
        double ctrlY = 2.0 * pose.midSpineYM - 0.5 * (pose.hipYM + pose.shoulderYM);
        return u * u * pose.hipYM + 2.0 * u * s * ctrlY + s * s * pose.shoulderYM;
    }
}
