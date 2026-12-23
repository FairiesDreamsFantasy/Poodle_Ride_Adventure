// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.abigay;

public final class AbigayBiomechanics {
    public static final double BARK_MAIN_GAIN = 0.5125;
    public static final double PETTING_GAIN = 1.040;
    public static final double GALLOP_PERIOD_MS = 400.0;
    public static final double ECHO_PRIMARY_MS = 150.0;
    public static final double ECHO_SECONDARY_MS = 300.0;
    public static final double DRY_NOSE_ROUGHNESS = 0.140;

    public enum GaitMode {
        IDLE,
        NYHABINGHI_VERY_SLOW,
        NYHABINGHI_SLOW,
        GALLOP_123,
        JUMP_ARC
    }

    private double phaseNorm;
    private double poodleYOffset;
    private double riderLeanYOffset;
    private double headYOffset;
    private double noseMirrorRadiance = 1.0;
    private int beat123 = 1;

    public static double dryNoseMirrorBrdf(double cosHalfAngle) {
        double ndh = Math.max(0.0, Math.min(1.0, cosHalfAngle));
        double alpha = DRY_NOSE_ROUGHNESS * DRY_NOSE_ROUGHNESS;
        double a2 = alpha * alpha;
        double denom = (ndh * ndh) * (a2 - 1.0) + 1.0;
        double ndf = a2 / (Math.PI * denom * denom);
        double fresnel = 0.042 + 0.958 * Math.pow(1.0 - ndh, 5.0);
        return (ndf * fresnel) / (1.0 + ndf * 0.08);
    }

    public static double nyhabinghiPulse(double phaseNorm, boolean verySlow) {
        double p = phaseNorm - Math.floor(phaseNorm);
        double sigma = verySlow ? 0.085 : 0.065;
        double twoVar = 2.0 * sigma * sigma;
        double e1 = Math.exp(-(p * p) / twoVar);
        double e2 = 0.72 * Math.exp(-Math.pow(p - 0.3125, 2.0) / twoVar);
        double e3 = 0.90 * Math.exp(-Math.pow(p - 0.6250, 2.0) / twoVar);
        return Math.max(0.0, Math.min(1.0, e1 + e2 + e3));
    }

    public void step(GaitMode mode, double dtMs, double riderLeanY, double cosHalfAngle) {
        double period = switch (mode) {
            case GALLOP_123, JUMP_ARC -> GALLOP_PERIOD_MS;
            case NYHABINGHI_SLOW -> 820.0;
            case NYHABINGHI_VERY_SLOW -> 1180.0;
            case IDLE -> 1600.0;
        };
        phaseNorm = (phaseNorm + Math.max(0.0, dtMs) / period) % 1.0;
        riderLeanYOffset = riderLeanY;
        beat123 = phaseNorm >= (2.0 / 3.0) ? 3 : (phaseNorm >= (1.0 / 3.0) ? 2 : 1);

        poodleYOffset = switch (mode) {
            case GALLOP_123 -> 3.25 * (0.68 * Math.sin(2.0 * Math.PI * phaseNorm)
                    + 0.32 * Math.sin(6.0 * Math.PI * phaseNorm - 0.25));
            case NYHABINGHI_SLOW -> 1.75 * nyhabinghiPulse(phaseNorm, false);
            case NYHABINGHI_VERY_SLOW -> 1.15 * nyhabinghiPulse(phaseNorm, true);
            case JUMP_ARC -> 5.0 * Math.sin(Math.PI * phaseNorm);
            case IDLE -> 0.45 * Math.sin(2.0 * Math.PI * phaseNorm);
        };
        headYOffset = poodleYOffset;
        noseMirrorRadiance = dryNoseMirrorBrdf(cosHalfAngle);
    }

    public boolean headInvariantHolds(double epsilon) {
        return Math.abs(headYOffset - poodleYOffset) <= epsilon;
    }

    public double getPoodleYOffset() { return poodleYOffset; }
    public double getHeadYOffset() { return headYOffset; }
    public double getRiderLeanYOffset() { return riderLeanYOffset; }
    public double getNoseMirrorRadiance() { return noseMirrorRadiance; }
    public int getBeat123() { return beat123; }
}
