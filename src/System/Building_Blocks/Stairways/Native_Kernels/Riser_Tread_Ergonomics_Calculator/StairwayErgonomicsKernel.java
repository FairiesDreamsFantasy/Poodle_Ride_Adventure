// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.stairways;

public final class StairwayErgonomicsKernel {
    public static final double CONST_ONE = 24.0;
    public static final double CONST_TWO = 25.5;
    public static final double CONST_THREE = 38.0;

    public record PraBbStrState(double val1, double val2, boolean valid) {}

    private StairwayErgonomicsKernel() {}

    public static PraBbStrState evaluate(double riser_in, double tread_in, double stair_width_ft) {
        double v1 = (Math.abs(riser_in) + CONST_ONE) * 0.5 + Math.abs(tread_in) * 0.25;
        double v2 = (Math.abs(stair_width_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbStrState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbStrState s = evaluate(7.0, 11.0, 6.0);
        return s.valid() && s.val1() > 0.0;
    }
}
