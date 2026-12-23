// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.walkways;

public final class PerimeterWalkwayKernel {
    public static final double CONST_ONE = 3.5;
    public static final double CONST_TWO = 4.8;
    public static final double CONST_THREE = 1.75;

    public record PraBbPwkState(double val1, double val2, boolean valid) {}

    private PerimeterWalkwayKernel() {}

    public static PraBbPwkState evaluate(double cantilever_ft, double slab_thick_ft, double rider_load_kg) {
        double v1 = (Math.abs(cantilever_ft) + CONST_ONE) * 0.5 + Math.abs(slab_thick_ft) * 0.25;
        double v2 = (Math.abs(rider_load_kg) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbPwkState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbPwkState s = evaluate(6.0, 0.8, 120.0);
        return s.valid() && s.val1() > 0.0;
    }
}
