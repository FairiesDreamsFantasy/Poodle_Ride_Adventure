// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldHydrologyKernel {
    public static final double CONST_ONE = 0.035;
    public static final double CONST_TWO = 9.80665;
    public static final double CONST_THREE = 12.0;

    public record PraBbWldHydState(double val1, double val2, boolean valid) {}

    private WorldHydrologyKernel() {}

    public static PraBbWldHydState evaluate(double hyd_radius_m, double channel_slope, double channel_area_m2) {
        double v1 = (Math.abs(hyd_radius_m) + CONST_ONE) * 0.5 + Math.abs(channel_slope) * 0.25;
        double v2 = (Math.abs(channel_area_m2) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldHydState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldHydState s = evaluate(1.2, 0.001, 24.0);
        return s.valid() && s.val1() > 0.0;
    }
}
