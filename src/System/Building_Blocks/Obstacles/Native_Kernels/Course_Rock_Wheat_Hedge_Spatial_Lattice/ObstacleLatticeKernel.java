// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.obstacles;

public final class ObstacleLatticeKernel {
    public static final double CONST_ONE = 328.0;
    public static final double CONST_TWO = 2624.0;
    public static final double CONST_THREE = 100.0;

    public record PraBbObsLatState(double val1, double val2, boolean valid) {}

    private ObstacleLatticeKernel() {}

    public static PraBbObsLatState evaluate(double current_dist_ft, double next_obs_dist_ft, double course_len_ft) {
        double v1 = (Math.abs(current_dist_ft) + CONST_ONE) * 0.5 + Math.abs(next_obs_dist_ft) * 0.25;
        double v2 = (Math.abs(course_len_ft) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbObsLatState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbObsLatState s = evaluate(520.0, 600.0, 5000.0);
        return s.valid() && s.val1() > 0.0;
    }
}
