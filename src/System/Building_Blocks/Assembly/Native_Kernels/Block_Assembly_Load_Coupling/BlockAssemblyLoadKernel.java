// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.assembly;

public final class BlockAssemblyLoadKernel {
    public static final double CONST_ONE = 0.50;
    public static final double CONST_TWO = 48.0;
    public static final double CONST_THREE = 9.80665;

    public record PraBbAsmState(double val1, double val2, boolean valid) {}

    private BlockAssemblyLoadKernel() {}

    public static PraBbAsmState evaluate(double course_count, double block_mass_kg, double lateral_wind_kn) {
        double v1 = (Math.abs(course_count) + CONST_ONE) * 0.5 + Math.abs(block_mass_kg) * 0.25;
        double v2 = (Math.abs(lateral_wind_kn) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbAsmState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbAsmState s = evaluate(12.0, 2.4, 0.02);
        return s.valid() && s.val1() > 0.0;
    }
}
