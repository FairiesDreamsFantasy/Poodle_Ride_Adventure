// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.ceiling;

public final class CeilingPlenumKernel {
    public static final double CONST_ONE = 4.0;
    public static final double CONST_TWO = 1.005;
    public static final double CONST_THREE = 1.204;

    public record PraBbClgPlnState(double val1, double val2, boolean valid) {}

    private CeilingPlenumKernel() {}

    public static PraBbClgPlnState evaluate(double volume_m3, double flow_m3_per_hr, double solar_gain_kw) {
        double v1 = (Math.abs(volume_m3) + CONST_ONE) * 0.5 + Math.abs(flow_m3_per_hr) * 0.25;
        double v2 = (Math.abs(solar_gain_kw) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbClgPlnState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbClgPlnState s = evaluate(200.0, 1200.0, 1.5);
        return s.valid() && s.val1() > 0.0;
    }
}
