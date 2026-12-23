// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.obstacles;

public final class ObstacleClearKernel {
    public static final double CONST_ONE = 0.0;
    public static final double CONST_TWO = 10.0;
    public static final double CONST_THREE = 200.0;

    public record PraBbObsClrState(double val1, double val2, boolean valid) {}

    private ObstacleClearKernel() {}

    public static PraBbObsClrState evaluate(double player_dist_ft, double obstacle_dist_ft, double is_jumping_01) {
        double v1 = (Math.abs(player_dist_ft) + CONST_ONE) * 0.5 + Math.abs(obstacle_dist_ft) * 0.25;
        double v2 = (Math.abs(is_jumping_01) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbObsClrState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbObsClrState s = evaluate(100.0, 105.0, 1.0);
        return s.valid() && s.val1() > 0.0;
    }
}
