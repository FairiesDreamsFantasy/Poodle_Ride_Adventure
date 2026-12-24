// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.doors;

public final class DoorHingeKernel {
    public static final double CONST_ONE = 30.0;
    public static final double CONST_TWO = 40.0;
    public static final double CONST_THREE = 18.5;

    public record PraBbDorHngState(double val1, double val2, boolean valid) {}

    private DoorHingeKernel() {}

    public static PraBbDorHngState evaluate(double leaf_width_ft, double open_angle_deg, double closer_damping) {
        double v1 = (Math.abs(leaf_width_ft) + CONST_ONE) * 0.5 + Math.abs(open_angle_deg) * 0.25;
        double v2 = (Math.abs(closer_damping) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbDorHngState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbDorHngState s = evaluate(32.0, 90.0, 1.2);
        return s.valid() && s.val1() > 0.0;
    }
}
