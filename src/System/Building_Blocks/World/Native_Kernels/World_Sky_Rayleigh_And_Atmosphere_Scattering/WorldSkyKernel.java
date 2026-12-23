// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldSkyKernel {
    public static final double CONST_ONE = 8500.0;
    public static final double CONST_TWO = 450.0;
    public static final double CONST_THREE = 650.0;

    public record PraBbWldSkyState(double val1, double val2, boolean valid) {}

    private WorldSkyKernel() {}

    public static PraBbWldSkyState evaluate(double altitude_m, double wavelength_nm, double sun_elev_deg) {
        double v1 = (Math.abs(altitude_m) + CONST_ONE) * 0.5 + Math.abs(wavelength_nm) * 0.25;
        double v2 = (Math.abs(sun_elev_deg) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldSkyState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldSkyState s = evaluate(100.0, 450.0, 42.0);
        return s.valid() && s.val1() > 0.0;
    }
}
