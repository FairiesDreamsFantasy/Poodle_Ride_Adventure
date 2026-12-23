// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.walls;

public final class WallAcousticAttenuationKernel {
    public static final double CONST_ONE = 14.5;
    public static final double CONST_TWO = 47.2;
    public static final double CONST_THREE = 6.5;

    public record PraBbWalState(double val1, double val2, boolean valid) {}

    private WallAcousticAttenuationKernel() {}

    public static PraBbWalState evaluate(double surface_mass_kg_m2, double freq_hz, double foam_depth_ft) {
        double v1 = (Math.abs(surface_mass_kg_m2) + CONST_ONE) * 0.5 + Math.abs(freq_hz) * 0.25;
        double v2 = (Math.abs(foam_depth_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWalState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWalState s = evaluate(45.0, 1000.0, 0.3);
        return s.valid() && s.val1() > 0.0;
    }
}
