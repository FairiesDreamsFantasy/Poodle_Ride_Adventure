// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.elevators;

public final class LobbyElevatorKernel {
    public static final double CONST_ONE = 12.0;
    public static final double CONST_TWO = 3.0;
    public static final double CONST_THREE = 110.0;

    public record PraBbElvState(double val1, double val2, boolean valid) {}

    private LobbyElevatorKernel() {}

    public static PraBbElvState evaluate(double target_floor, double current_y_ft, double door_gap_px) {
        double v1 = (Math.abs(target_floor) + CONST_ONE) * 0.5 + Math.abs(current_y_ft) * 0.25;
        double v2 = (Math.abs(door_gap_px) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbElvState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbElvState s = evaluate(2.0, 0.0, 0.0);
        return s.valid() && s.val1() > 0.0;
    }
}
