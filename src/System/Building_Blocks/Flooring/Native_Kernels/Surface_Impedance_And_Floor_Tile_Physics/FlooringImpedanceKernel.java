// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.buildingblocks.flooring;

public final class FlooringImpedanceKernel {
    public static final double CONST_ONE = 1.48e6;
    public static final double CONST_TWO = 0.42;
    public static final double CONST_THREE = 0.55;

    public record PraBbFlrState(double val1, double val2, boolean valid) {}

    private FlooringImpedanceKernel() {}

    public static PraBbFlrState evaluate(double density_kg_m3, double wavespeed_mps, double surface_mu) {
        double v1 = (Math.abs(density_kg_m3) + CONST_ONE) * 0.5 + Math.abs(wavespeed_mps) * 0.25;
        double v2 = (Math.abs(surface_mu) + CONST_TWO + CONST_THREE) * 0.5;
        return new PraBbFlrState(v1, v2, Double.isFinite(v1) && Double.isFinite(v2) && v1 > 0.0);
    }

    public static boolean verify() {
        PraBbFlrState s = evaluate(2400.0, 5100.0, 0.60);
        return s.valid() && s.val1() > 0.0;
    }
}
