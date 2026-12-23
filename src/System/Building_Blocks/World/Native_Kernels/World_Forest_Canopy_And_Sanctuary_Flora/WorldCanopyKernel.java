// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldCanopyKernel {
    public static final double CONST_ONE = 0.58;
    public static final double CONST_TWO = 0.82;
    public static final double CONST_THREE = 0.24;

    public record PraBbWldCanState(double val1, double val2, boolean valid) {}

    private WorldCanopyKernel() {}

    public static PraBbWldCanState evaluate(double leaf_area_idx, double incident_par, double soil_moisture_01) {
        double v1 = (Math.abs(leaf_area_idx) + CONST_ONE) * 0.5 + Math.abs(incident_par) * 0.25;
        double v2 = (Math.abs(soil_moisture_01) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldCanState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldCanState s = evaluate(3.0, 800.0, 0.55);
        return s.valid() && s.val1() > 0.0;
    }
}
