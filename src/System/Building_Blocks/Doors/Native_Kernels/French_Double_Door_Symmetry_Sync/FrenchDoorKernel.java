// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.doors;

public final class FrenchDoorKernel {
    public static final double CONST_ONE = 1.8;
    public static final double CONST_TWO = 1.5;
    public static final double CONST_THREE = 0.75;

    public record PraBbDorFrnState(double val1, double val2, boolean valid) {}

    private FrenchDoorKernel() {}

    public static PraBbDorFrnState evaluate(double left_angle_deg, double right_angle_deg, double bay_width_ft) {
        double v1 = (Math.abs(left_angle_deg) + CONST_ONE) * 0.5 + Math.abs(right_angle_deg) * 0.25;
        double v2 = (Math.abs(bay_width_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbDorFrnState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbDorFrnState s = evaluate(90.0, 90.0, 8.0);
        return s.valid() && s.val1() > 0.0;
    }
}
