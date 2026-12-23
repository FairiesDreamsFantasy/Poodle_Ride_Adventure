// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.alvita;

public final class AlvitaEquineKernel {
    public static final double SHOULDER_HEIGHT_FT = 5.25;
    public static final double HEAD_HEIGHT_FT = 7.0;
    public static final int PONY_COLOR_RGB = 0xF48FB1;
    public static final int MANE_COLOR_RGB = 0xFFFFFF;
    public static final int EYE_COLOR_RGB = 0x03A9F4;

    public record EquinePose(
        double shoulderYFt,
        double headYFt,
        double neckLiftFt,
        double stridePhaseRad,
        double coatManeContrastRatio,
        double eyeCoatDeltaLuma,
        boolean doorwayClearanceOk
    ) {}

    private AlvitaEquineKernel() {}

    private static double channelToLinear(int ch) {
        double c = (ch & 0xFF) / 255.0;
        return c <= 0.04045 ? (c / 12.92) : Math.pow((c + 0.055) / 1.055, 2.4);
    }

    public static double relativeLuminance(int hexRgb) {
        double r = channelToLinear(hexRgb >> 16);
        double g = channelToLinear(hexRgb >> 8);
        double b = channelToLinear(hexRgb);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    public static EquinePose evalPose(
        double gaitPhaseRad,
        double speedFps,
        double overheadClearanceFt
    ) {
        double amp = Math.min(0.22, Math.max(0.0, speedFps) * 0.012);
        double bob = Math.sin(gaitPhaseRad) * amp;
        double shoulderY = SHOULDER_HEIGHT_FT + bob;
        double headY = HEAD_HEIGHT_FT + bob * 0.85;

        double lPony = relativeLuminance(PONY_COLOR_RGB);
        double lMane = relativeLuminance(MANE_COLOR_RGB);
        double lEye = relativeLuminance(EYE_COLOR_RGB);
        double hi = Math.max(lPony, lMane);
        double lo = Math.min(lPony, lMane);

        return new EquinePose(
            shoulderY,
            headY,
            headY - shoulderY,
            gaitPhaseRad,
            (hi + 0.05) / (lo + 0.05),
            Math.abs(lPony - lEye),
            headY <= overheadClearanceFt
        );
    }

    public static boolean verifyConstants() {
        return Math.abs(SHOULDER_HEIGHT_FT - 5.25) <= 1e-9
            && Math.abs(HEAD_HEIGHT_FT - 7.0) <= 1e-9
            && PONY_COLOR_RGB == 0xF48FB1
            && MANE_COLOR_RGB == 0xFFFFFF
            && EYE_COLOR_RGB == 0x03A9F4;
    }
}
