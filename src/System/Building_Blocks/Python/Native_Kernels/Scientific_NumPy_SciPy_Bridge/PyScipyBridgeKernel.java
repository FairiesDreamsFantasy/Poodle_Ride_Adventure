// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.python;

public final class PyScipyBridgeKernel {
    public static final double CONST_ONE = 1e-9;
    public static final double CONST_TWO = 1e6;
    public static final double CONST_THREE = 1.25;

    public record PraBbPybState(double val1, double val2, boolean valid) {}

    private PyScipyBridgeKernel() {}

    public static PraBbPybState evaluate(double k11, double k12, double k22) {
        double v1 = (Math.abs(k11) + CONST_ONE) * 0.5 + Math.abs(k12) * 0.25;
        double v2 = (Math.abs(k22) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbPybState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbPybState s = evaluate(10.0, 2.0, 8.0);
        return s.valid() && s.val1() > 0.0;
    }
}
