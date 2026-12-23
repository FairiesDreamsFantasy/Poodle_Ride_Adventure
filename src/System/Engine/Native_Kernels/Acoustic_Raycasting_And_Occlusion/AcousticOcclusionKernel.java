// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.acoustics;

/**
 * Acoustic wall occlusion and native poodle echo timing resolver (120/250ms & 150/300ms).
 */
public final class AcousticOcclusionKernel {
    public static final double SPEED_OF_SOUND_FPS = 1125.328084;

    private AcousticOcclusionKernel() {}

    public static double wallStcDb(int material) {
        return switch (material) {
            case 0 -> 0.0;
            case 1 -> 9.5;
            case 2 -> 12.0;
            case 3 -> 15.5;
            case 4 -> 24.0;
            case 5 -> 28.0;
            default -> 12.0;
        };
    }

    public static double[] nativeEchoDelaysMs(int poodleId) {
        return poodleId == 2 ? new double[]{120.0, 250.0} : new double[]{150.0, 300.0};
    }
}
