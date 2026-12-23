// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.particles;

/**
 * Bounded particle envelope and semi-implicit drag kernel.
 */
public final class ParticleFluidKernel {
    private ParticleFluidKernel() {}

    public static double particleAlpha(double ageSec, double lifeSec) {
        if (lifeSec <= 1e-9) return 0.0;
        double t = ageSec / lifeSec;
        if (t <= 0.0 || t >= 1.0) return 0.0;
        return t < 0.15 ? (t / 0.15) : Math.max(0.0, 1.0 - (t - 0.15) / 0.85);
    }

    public static double dragStep(double v, double wind, double drag, double dt) {
        return v - drag * (v - wind) * dt;
    }
}
