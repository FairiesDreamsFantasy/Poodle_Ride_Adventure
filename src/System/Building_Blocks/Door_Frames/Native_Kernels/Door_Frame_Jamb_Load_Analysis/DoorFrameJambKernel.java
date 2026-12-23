// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.doorframes;

public final class DoorFrameJambKernel {
    public static final double CONST_ONE = 20.0;
    public static final double CONST_TWO = 20.0;
    public static final double CONST_THREE = 360.0;

    public record PraBbDfrState(double val1, double val2, boolean valid) {}

    private DoorFrameJambKernel() {}

    public static PraBbDfrState evaluate(double opening_width_ft, double header_load_kn, double jamb_modulus_gpa) {
        double v1 = (Math.abs(opening_width_ft) + CONST_ONE) * 0.5 + Math.abs(header_load_kn) * 0.25;
        double v2 = (Math.abs(jamb_modulus_gpa) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbDfrState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbDfrState s = evaluate(16.0, 12.0, 20.0);
        return s.valid() && s.val1() > 0.0;
    }
}
