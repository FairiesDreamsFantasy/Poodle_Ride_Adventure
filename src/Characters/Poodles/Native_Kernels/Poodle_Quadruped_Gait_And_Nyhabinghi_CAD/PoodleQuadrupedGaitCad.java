// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.gait;

public final class PoodleQuadrupedGaitCad {
    public static final int STEP_DIVISIONS = 16;
    public static final double GALLOP_STD_A_MS = 400.0;
    public static final double GALLOP_STD_AA_MS = 300.0;
    public static final double NYHABINGHI_SLOW_MS = 820.0;
    public static final double NYHABINGHI_VSLOW_MS = 1180.0;

    public enum Standard { STD_A, STD_AA }
    public enum Regime { STAND, NYHA_VSLOW, NYHA_SLOW, GALLOP_123 }

    public record Frame(double phaseNorm, int stepUnit16, int beat123, double poodleYOffset, double headYOffset) {}

    private final Standard stdMode;
    private double phaseNorm;

    public PoodleQuadrupedGaitCad(Standard stdMode) {
        this.stdMode = stdMode;
    }

    public static double nyhabinghiGroove(double phase, boolean verySlow) {
        double p = phase - Math.floor(phase);
        double w = verySlow ? 0.085 : 0.065;
        double inv2 = 1.0 / (2.0 * w * w);
        double a1 = Math.exp(-(p * p) * inv2);
        double a2 = 0.72 * Math.exp(-Math.pow(p - 0.3125, 2.0) * inv2);
        double a3 = 0.90 * Math.exp(-Math.pow(p - 0.6250, 2.0) * inv2);
        return Math.min(1.0, a1 + a2 + a3);
    }

    public Frame advance(Regime regime, double dtMs) {
        double period = switch (regime) {
            case NYHA_VSLOW -> NYHABINGHI_VSLOW_MS;
            case NYHA_SLOW -> NYHABINGHI_SLOW_MS;
            case GALLOP_123 -> (stdMode == Standard.STD_AA) ? GALLOP_STD_AA_MS : GALLOP_STD_A_MS;
            case STAND -> 1600.0;
        };
        phaseNorm = (phaseNorm + Math.max(0.0, dtMs) / period) % 1.0;
        int unit16 = ((int) Math.floor(phaseNorm * STEP_DIVISIONS)) & 15;
        int beat = phaseNorm >= (2.0 / 3.0) ? 3 : (phaseNorm >= (1.0 / 3.0) ? 2 : 1);
        double y = switch (regime) {
            case GALLOP_123 -> 3.20 * (0.68 * Math.sin(2.0 * Math.PI * phaseNorm)
                    + 0.32 * Math.sin(6.0 * Math.PI * phaseNorm - 0.22));
            case NYHA_SLOW -> 1.75 * nyhabinghiGroove(phaseNorm, false);
            case NYHA_VSLOW -> 1.15 * nyhabinghiGroove(phaseNorm, true);
            case STAND -> 0.40 * Math.sin(2.0 * Math.PI * phaseNorm);
        };
        return new Frame(phaseNorm, unit16, beat, y, y);
    }
}
