// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.obstacles;

public final class PillarColumnKernel {
    public static final double CONST_ONE = 9.8696044;
    public static final double CONST_TWO = 1.65;
    public static final double CONST_THREE = 12.0;

    public record PraBbObsPilState(double val1, double val2, boolean valid) {}

    private PillarColumnKernel() {}

    public static PraBbObsPilState evaluate(double col_height_ft, double col_radius_ft, double axial_load_kn) {
        double v1 = (Math.abs(col_height_ft) + CONST_ONE) * 0.5 + Math.abs(col_radius_ft) * 0.25;
        double v2 = (Math.abs(axial_load_kn) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbObsPilState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbObsPilState s = evaluate(12.0, 1.0, 150.0);
        return s.valid() && s.val1() > 0.0;
    }
}
