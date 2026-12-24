// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.doors;

public final class SlidingDoorKernel {
    public static final double CONST_ONE = 0.025;
    public static final double CONST_TWO = 4.5;
    public static final double CONST_THREE = 9.80665;

    public record PraBbDorSldState(double val1, double val2, boolean valid) {}

    private SlidingDoorKernel() {}

    public static PraBbDorSldState evaluate(double door_mass_kg, double drive_force_n, double track_pos_01) {
        double v1 = (Math.abs(door_mass_kg) + CONST_ONE) * 0.5 + Math.abs(drive_force_n) * 0.25;
        double v2 = (Math.abs(track_pos_01) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbDorSldState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbDorSldState s = evaluate(40.0, 35.0, 0.5);
        return s.valid() && s.val1() > 0.0;
    }
}
