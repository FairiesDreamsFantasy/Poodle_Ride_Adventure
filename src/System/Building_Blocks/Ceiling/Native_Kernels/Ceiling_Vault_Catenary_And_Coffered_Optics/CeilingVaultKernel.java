// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.ceiling;

public final class CeilingVaultKernel {
    public static final double CONST_ONE = 10.0;
    public static final double CONST_TWO = 4.0;
    public static final double CONST_THREE = 4.0;

    public record PraBbClgVltState(double val1, double val2, boolean valid) {}

    private CeilingVaultKernel() {}

    public static PraBbClgVltState evaluate(double norm_x_01, double vault_rise_ft, double panel_depth_ft) {
        double v1 = (Math.abs(norm_x_01) + CONST_ONE) * 0.5 + Math.abs(vault_rise_ft) * 0.25;
        double v2 = (Math.abs(panel_depth_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbClgVltState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbClgVltState s = evaluate(0.0, 4.0, 0.5);
        return s.valid() && s.val1() > 0.0;
    }
}
