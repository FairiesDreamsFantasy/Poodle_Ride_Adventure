// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldWeatherKernel {
    public static final double CONST_ONE = 3.912;
    public static final double CONST_TWO = 0.45;
    public static final double CONST_THREE = 1.225;

    public record PraBbWldWthState(double val1, double val2, boolean valid) {}

    private WorldWeatherKernel() {}

    public static PraBbWldWthState evaluate(double drop_diam_mm, double extinction_km_inv, double wind_mph) {
        double v1 = (Math.abs(drop_diam_mm) + CONST_ONE) * 0.5 + Math.abs(extinction_km_inv) * 0.25;
        double v2 = (Math.abs(wind_mph) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldWthState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldWthState s = evaluate(2.5, 0.5, 12.0);
        return s.valid() && s.val1() > 0.0;
    }
}
