// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.pablo;

public final class PabloBoundsKernel {
    public static final double BODY_HEIGHT_FT = 4.0;
    public static final double HAT_CENTER_Y_FT = 4.2;
    public static final double HAT_HEIGHT_FT = 0.5;
    public static final double HAT_BRIM_RADIUS_FT = 1.2;
    public static final int SKIN_COLOR_RGB = 0x8D5524;

    public record PabloBoundsReport(
        double totalHeightFt,
        double maxBrimDiameterFt,
        double totalVolumeFt3,
        double centerOfMassYFt,
        boolean fitsUnderLintel
    ) {}

    private PabloBoundsKernel() {}

    public static PabloBoundsReport computeBounds(double uniformScale, double lintelHeightFt) {
        double s = Math.max(0.1, uniformScale);
        double totalH = (HAT_CENTER_Y_FT + HAT_HEIGHT_FT * 0.5) * s;
        double brimD = (HAT_BRIM_RADIUS_FT * 2.0) * s;

        double r1 = 0.8 * s;
        double r2 = 1.2 * s;
        double hh = 0.5 * s;
        double hatV = (Math.PI * hh / 3.0) * (r1 * r1 + r1 * r2 + r2 * r2);
        double bodyV = (4.0 + 1.05 * 2.0 * 1.05 + 1.1 * 1.0 * 1.1) * s * s * s;

        return new PabloBoundsReport(
            totalH,
            brimD,
            bodyV + hatV,
            1.98 * s,
            totalH <= lintelHeightFt
        );
    }

    public static boolean verifyConstants() {
        return Math.abs(BODY_HEIGHT_FT - 4.0) <= 1e-9
            && Math.abs(HAT_BRIM_RADIUS_FT - 1.2) <= 1e-9
            && SKIN_COLOR_RGB == 0x8D5524;
    }
}
