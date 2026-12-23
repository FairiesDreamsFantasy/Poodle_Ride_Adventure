// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.archways;

public final class ArchwayKeystoneKernel {
    public static final double CONST_ONE = 16.0;
    public static final double CONST_TWO = 0.62;
    public static final double CONST_THREE = 1.50;

    public record PraBbArchState(double val1, double val2, boolean valid) {}

    private ArchwayKeystoneKernel() {}

    public static PraBbArchState evaluate(double span_ft, double rise_ft, double crown_load_kn) {
        double v1 = (Math.abs(span_ft) + CONST_ONE) * 0.5 + Math.abs(rise_ft) * 0.25;
        double v2 = (Math.abs(crown_load_kn) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbArchState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbArchState s = evaluate(16.0, 4.0, 32.0);
        return s.valid() && s.val1() > 0.0;
    }
}
