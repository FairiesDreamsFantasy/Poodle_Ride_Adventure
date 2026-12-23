// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldClimateKernel {
    public static final double CONST_ONE = 1361.0;
    public static final double CONST_TWO = 16.0;
    public static final double CONST_THREE = 3.0;

    public record PraBbWldClmState(double val1, double val2, boolean valid) {}

    private WorldClimateKernel() {}

    public static PraBbWldClmState evaluate(double hour_0_24, double cloud_cover_01, double air_mass) {
        double v1 = (Math.abs(hour_0_24) + CONST_ONE) * 0.5 + Math.abs(cloud_cover_01) * 0.25;
        double v2 = (Math.abs(air_mass) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldClmState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldClmState s = evaluate(20.0, 0.2, 1.5);
        return s.valid() && s.val1() > 0.0;
    }
}
