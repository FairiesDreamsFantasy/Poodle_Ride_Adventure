// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.doors;

public final class CellarDoorKernel {
    public static final double CONST_ONE = 1320.0;
    public static final double CONST_TWO = 20.0;
    public static final double CONST_THREE = 16.0;

    public record PraBbDorCelState(double val1, double val2, boolean valid) {}

    private CellarDoorKernel() {}

    public static PraBbDorCelState evaluate(double gasket_comp_01, double pressure_diff_pa, double latch_engage_01) {
        double v1 = (Math.abs(gasket_comp_01) + CONST_ONE) * 0.5 + Math.abs(pressure_diff_pa) * 0.25;
        double v2 = (Math.abs(latch_engage_01) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbDorCelState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbDorCelState s = evaluate(0.92, 25.0, 1.0);
        return s.valid() && s.val1() > 0.0;
    }
}
