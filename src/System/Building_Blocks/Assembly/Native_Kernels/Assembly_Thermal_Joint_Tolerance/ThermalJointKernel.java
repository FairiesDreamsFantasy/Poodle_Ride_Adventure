// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.assembly;

public final class ThermalJointKernel {
    public static final double CONST_ONE = 1.1e-5;
    public static final double CONST_TWO = 0.375;
    public static final double CONST_THREE = 40.0;

    public record PraBbAsmtState(double val1, double val2, boolean valid) {}

    private ThermalJointKernel() {}

    public static PraBbAsmtState evaluate(double span_ft, double delta_temp_f, double joint_spacing_ft) {
        double v1 = (Math.abs(span_ft) + CONST_ONE) * 0.5 + Math.abs(delta_temp_f) * 0.25;
        double v2 = (Math.abs(joint_spacing_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbAsmtState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbAsmtState s = evaluate(40.0, 65.0, 40.0);
        return s.valid() && s.val1() > 0.0;
    }
}
