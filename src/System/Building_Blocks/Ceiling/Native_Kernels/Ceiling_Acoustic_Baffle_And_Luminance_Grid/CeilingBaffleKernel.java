// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.ceiling;

public final class CeilingBaffleKernel {
    public static final double CONST_ONE = 6.0;
    public static final double CONST_TWO = 6.0;
    public static final double CONST_THREE = 0.85;

    public record PraBbClgBafState(double val1, double val2, boolean valid) {}

    private CeilingBaffleKernel() {}

    public static PraBbClgBafState evaluate(double room_area_ft2, double baffle_coverage_01, double time_sec) {
        double v1 = (Math.abs(room_area_ft2) + CONST_ONE) * 0.5 + Math.abs(baffle_coverage_01) * 0.25;
        double v2 = (Math.abs(time_sec) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbClgBafState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbClgBafState s = evaluate(400.0, 0.60, 1.0);
        return s.valid() && s.val1() > 0.0;
    }
}
