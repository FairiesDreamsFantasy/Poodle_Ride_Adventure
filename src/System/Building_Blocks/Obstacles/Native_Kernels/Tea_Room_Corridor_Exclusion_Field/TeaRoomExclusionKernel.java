// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.obstacles;

public final class TeaRoomExclusionKernel {
    public static final double CONST_ONE = 200.0;
    public static final double CONST_TWO = 24.0;
    public static final double CONST_THREE = 30.0;

    public record PraBbObsTeaState(double val1, double val2, boolean valid) {}

    private TeaRoomExclusionKernel() {}

    public static PraBbObsTeaState evaluate(double table_y_ft, double table_radius_ft, double door_width_ft) {
        double v1 = (Math.abs(table_y_ft) + CONST_ONE) * 0.5 + Math.abs(table_radius_ft) * 0.25;
        double v2 = (Math.abs(door_width_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbObsTeaState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbObsTeaState s = evaluate(160.0, 8.0, 35.0);
        return s.valid() && s.val1() > 0.0;
    }
}
