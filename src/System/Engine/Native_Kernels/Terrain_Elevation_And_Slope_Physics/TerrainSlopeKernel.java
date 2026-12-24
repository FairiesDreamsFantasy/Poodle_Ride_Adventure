// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.terrain;

/**
 * Sky Ramp 19.5-ft geometry and slope elevation utilities.
 */
public final class TerrainSlopeKernel {
    public static final double SKY_RAMP_WIDTH_FT = 19.5;
    public static final double MAX_CLIMBABLE_SLOPE_DEG = 38.0;

    private TerrainSlopeKernel() {}

    public static boolean withinSkyRampWidth(double wxFt, double centerXFt) {
        return Math.abs(wxFt - centerXFt) <= 0.5 * SKY_RAMP_WIDTH_FT;
    }

    public static double bilinearZ(double z00, double z10, double z01, double z11, double u, double v) {
        double z0 = z00 + (z10 - z00) * u;
        double z1 = z01 + (z11 - z01) * u;
        return z0 + (z1 - z0) * v;
    }
}
