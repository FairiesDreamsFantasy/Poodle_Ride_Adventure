// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.world;

public final class WorldGeomorphKernel {
    public static final double CONST_ONE = 34.0;
    public static final double CONST_TWO = 5.670374e-8;
    public static final double CONST_THREE = 0.18;

    public record PraBbWldGeoState(double val1, double val2, boolean valid) {}

    private WorldGeomorphKernel() {}

    public static PraBbWldGeoState evaluate(double slope_deg, double cavern_vol_m3, double cavern_surf_m2) {
        double v1 = (Math.abs(slope_deg) + CONST_ONE) * 0.5 + Math.abs(cavern_vol_m3) * 0.25;
        double v2 = (Math.abs(cavern_surf_m2) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbWldGeoState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbWldGeoState s = evaluate(22.0, 1800.0, 900.0);
        return s.valid() && s.val1() > 0.0;
    }
}
