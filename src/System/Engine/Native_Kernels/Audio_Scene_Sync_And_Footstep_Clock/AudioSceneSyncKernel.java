// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.audiosync;

/**
 * Crafted audio gain constants and token-guarded landing velocity scaler.
 */
public final class AudioSceneSyncKernel {
    public static final double ABIGAY_BARK_YIP_GAIN = 0.5125;
    public static final double PETTING_GAIN_STD_A = 1.040;
    public static final double PETTING_GAIN_ABIGAIL = 1.050;

    private AudioSceneSyncKernel() {}

    public static double pettingGainForPoodle(int poodleId) {
        if (poodleId == 4) return PETTING_GAIN_ABIGAIL;
        if (poodleId == 1 || poodleId == 2 || poodleId == 3 || poodleId == 5) return PETTING_GAIN_STD_A;
        return 0.0;
    }

    public static double landingGain(double impactVzFps) {
        return Math.max(0.22, Math.min(1.0, Math.abs(impactVzFps) / 18.0));
    }
}
