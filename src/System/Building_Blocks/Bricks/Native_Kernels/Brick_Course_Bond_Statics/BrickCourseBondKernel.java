// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.bricks;

public final class BrickCourseBondKernel {
    public static final double CONST_ONE = 0.50;
    public static final double CONST_TWO = 0.20;
    public static final double CONST_THREE = 0.50;

    public record PraBbBrkState(double val1, double val2, boolean valid) {}

    private BrickCourseBondKernel() {}

    public static PraBbBrkState evaluate(double wall_span_ft, double wall_height_ft, double mortar_thickness_ft) {
        double v1 = (Math.abs(wall_span_ft) + CONST_ONE) * 0.5 + Math.abs(wall_height_ft) * 0.25;
        double v2 = (Math.abs(mortar_thickness_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbBrkState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbBrkState s = evaluate(20.0, 10.0, 0.025);
        return s.valid() && s.val1() > 0.0;
    }
}
