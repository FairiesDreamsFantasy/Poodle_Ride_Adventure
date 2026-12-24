// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.general;

public final class BlocksRegistryKernel {
    public static final double CONST_ONE = 1.0;
    public static final double CONST_TWO = 10.0;
    public static final double CONST_THREE = 4.0;

    public record PraBbGenState(double val1, double val2, boolean valid) {}

    private BlocksRegistryKernel() {}

    public static PraBbGenState evaluate(double width_ft, double height_ft, double depth_ft) {
        double v1 = (Math.abs(width_ft) + CONST_ONE) * 0.5 + Math.abs(height_ft) * 0.25;
        double v2 = (Math.abs(depth_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbGenState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbGenState s = evaluate(4.0, 8.0, 0.2);
        return s.valid() && s.val1() > 0.0;
    }
}
