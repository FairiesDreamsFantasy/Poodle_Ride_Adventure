// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.animation;

/**
 * Analytical 2-bone limb IK and Anninne-Amelia 45-degree tail stance kernel.
 */
public final class QuadrupedIkKernel {
    public static final double ANNINNE_TAIL_STANCE_DEG = 45.0;

    private QuadrupedIkKernel() {}

    public static double tailAngleDeg(int poodleId, double phase01, double excitement01) {
        double exc = Math.max(0.0, Math.min(1.0, excitement01));
        if (poodleId == 2) {
            return ANNINNE_TAIL_STANCE_DEG + 3.5 * exc * Math.sin(2.0 * Math.PI * phase01);
        }
        return 52.0 + (6.0 + 8.0 * exc) * Math.sin(2.0 * Math.PI * phase01);
    }

    public static boolean isCraftedGaitPermitted(int poodleId) {
        return poodleId != 90 && poodleId != 91;
    }
}
