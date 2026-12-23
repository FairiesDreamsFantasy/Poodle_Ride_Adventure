// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldMarineKernel {
    public static final double CONST_ONE = 1025.0;
    public static final double CONST_TWO = 9.80665;
    public static final double CONST_THREE = 101.325;

    public record PraBbWldOcnState(double val1, double val2, boolean valid) {}

    private WorldMarineKernel() {}

    public static PraBbWldOcnState evaluate(double wavelength_m, double water_depth_m, double wave_height_m) {
        double v1 = (Math.abs(wavelength_m) + CONST_ONE) * 0.5 + Math.abs(water_depth_m) * 0.25;
        double v2 = (Math.abs(wave_height_m) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldOcnState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldOcnState s = evaluate(20.0, 15.0, 1.2);
        return s.valid() && s.val1() > 0.0;
    }
}
