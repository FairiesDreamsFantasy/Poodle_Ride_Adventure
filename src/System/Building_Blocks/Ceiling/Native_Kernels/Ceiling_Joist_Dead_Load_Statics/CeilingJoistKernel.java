// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.ceiling;

public final class CeilingJoistKernel {
    public static final double CONST_ONE = 16.0;
    public static final double CONST_TWO = 85.0;
    public static final double CONST_THREE = 240.0;

    public record PraBbClgJstState(double val1, double val2, boolean valid) {}

    private CeilingJoistKernel() {}

    public static PraBbClgJstState evaluate(double joist_span_ft, double dead_load_kpa, double chandelier_kg) {
        double v1 = (Math.abs(joist_span_ft) + CONST_ONE) * 0.5 + Math.abs(dead_load_kpa) * 0.25;
        double v2 = (Math.abs(chandelier_kg) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbClgJstState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbClgJstState s = evaluate(16.0, 1.5, 25.0);
        return s.valid() && s.val1() > 0.0;
    }
}
