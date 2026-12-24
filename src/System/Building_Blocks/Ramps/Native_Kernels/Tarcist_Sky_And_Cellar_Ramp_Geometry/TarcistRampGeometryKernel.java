// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.ramps;

public final class TarcistRampGeometryKernel {
    public static final double CONST_ONE = 19.5;
    public static final double CONST_TWO = 60.0;
    public static final double CONST_THREE = 50.0;

    public record PraBbRmpState(double val1, double val2, boolean valid) {}

    private TarcistRampGeometryKernel() {}

    public static PraBbRmpState evaluate(double pos_x_ft, double rise_ft, double run_ft) {
        double v1 = (Math.abs(pos_x_ft) + CONST_ONE) * 0.5 + Math.abs(rise_ft) * 0.25;
        double v2 = (Math.abs(run_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbRmpState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbRmpState s = evaluate(10.0, 12.0, 60.0);
        return s.valid() && s.val1() > 0.0;
    }
}
