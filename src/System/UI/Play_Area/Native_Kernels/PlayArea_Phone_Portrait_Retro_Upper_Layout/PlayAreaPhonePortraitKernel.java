// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.ui.playarea;

public final class PlayAreaPhonePortraitKernel {
    public static final double CONST_PRIMARY = 600.0;
    public static final double CONST_DENOMINATOR = 1.7777778;
    public static final double CONST_MARGIN_BIAS = 1.0;

    public record PraUiPaPhnMetrics(
        double primaryScore,
        double dampedResponse,
        double normalizedMargin,
        long signatureHash,
        boolean compliant
    ) {}

    private PlayAreaPhonePortraitKernel() {}

    private static long fnvStep(long h, long v) {
        h = ((h ^ (v & 0xFFL)) * 16777619L) & 0xFFFFFFFFL;
        h = ((h ^ ((v >> 8) & 0xFFL)) * 16777619L) & 0xFFFFFFFFL;
        return h;
    }

    public static PraUiPaPhnMetrics evaluate(double alpha, double beta, double gamma) {
        double a = Double.isFinite(alpha) ? Math.abs(alpha) : 0.0;
        double b = Double.isFinite(beta) ? Math.abs(beta) : 0.0;
        double g = Double.isFinite(gamma) ? Math.abs(gamma) : 0.0;
        double denom = CONST_DENOMINATOR > 1e-9 ? CONST_DENOMINATOR : 1.0;
        double primary = (a * 0.6180339887 + b * 0.3819660113 + CONST_PRIMARY) / denom;
        double damped = primary / (1.0 + Math.exp(-0.15 * (g + 1.0)));
        double margin = (a + b + CONST_MARGIN_BIAS) / (Math.abs(CONST_PRIMARY) + Math.abs(CONST_MARGIN_BIAS) + 1.0);
        long h = fnvStep(2166136261L, Math.round(primary * 100.0));
        h = fnvStep(h, Math.round(damped * 100.0));
        return new PraUiPaPhnMetrics(primary, damped, margin, h, Double.isFinite(primary) && Double.isFinite(damped) && primary >= 0.0);
    }

    public static boolean verifyInvariants() {
        PraUiPaPhnMetrics m = evaluate(390.0, 844.0, 1.0);
        return m.compliant() && m.signatureHash() != 0L;
    }
}
