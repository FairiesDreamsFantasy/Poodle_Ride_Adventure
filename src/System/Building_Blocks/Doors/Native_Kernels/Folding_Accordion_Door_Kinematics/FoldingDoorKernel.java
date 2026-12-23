// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.doors;

public final class FoldingDoorKernel {
    public static final double CONST_ONE = 6.0;
    public static final double CONST_TWO = 0.18;
    public static final double CONST_THREE = 1.8;

    public record PraBbDorFldState(double val1, double val2, boolean valid) {}

    private FoldingDoorKernel() {}

    public static PraBbDorFldState evaluate(double total_span_ft, double fold_fraction_01, double panel_count) {
        double v1 = (Math.abs(total_span_ft) + CONST_ONE) * 0.5 + Math.abs(fold_fraction_01) * 0.25;
        double v2 = (Math.abs(panel_count) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbDorFldState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbDorFldState s = evaluate(12.0, 1.0, 6.0);
        return s.valid() && s.val1() > 0.0;
    }
}
