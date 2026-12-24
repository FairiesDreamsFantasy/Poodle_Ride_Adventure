// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.doorways;

public final class ManorDoorwaysKernel {
    public static final double CONST_ONE = 1320.0;
    public static final double CONST_TWO = 16.0;
    public static final double CONST_THREE = 30.0;

    public record PraBbDwyState(double val1, double val2, boolean valid) {}

    private ManorDoorwaysKernel() {}

    public static PraBbDwyState evaluate(double player_x_ft, double player_y_ft, double threshold_w_ft) {
        double v1 = (Math.abs(player_x_ft) + CONST_ONE) * 0.5 + Math.abs(player_y_ft) * 0.25;
        double v2 = (Math.abs(threshold_w_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbDwyState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbDwyState s = evaluate(10.0, 1320.0, 35.0);
        return s.valid() && s.val1() > 0.0;
    }
}
