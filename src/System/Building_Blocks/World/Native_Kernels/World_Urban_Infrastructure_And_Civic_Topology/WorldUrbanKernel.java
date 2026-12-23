// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldUrbanKernel {
    public static final double CONST_ONE = 8.0;
    public static final double CONST_TWO = 24.0;
    public static final double CONST_THREE = 400.0;

    public record PraBbWldUrbState(double val1, double val2, boolean valid) {}

    private WorldUrbanKernel() {}

    public static PraBbWldUrbState evaluate(double block_width_ft, double sidewalk_w_ft, double pedestrian_count) {
        double v1 = (Math.abs(block_width_ft) + CONST_ONE) * 0.5 + Math.abs(sidewalk_w_ft) * 0.25;
        double v2 = (Math.abs(pedestrian_count) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldUrbState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldUrbState s = evaluate(400.0, 10.0, 80.0);
        return s.valid() && s.val1() > 0.0;
    }
}
