// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.kitchenstaff;

public final class KitchenStaffPhysicsKernel {
    public static final int COOK_COUNT = 8;

    public enum KitchenStaffRole {
        FEMALE_COOK,
        GENERAL_STAFF
    }

    public record KitchenStaffRenderState(
        double idleBobPx,
        double dressWidthPx,
        double dressHeightPx,
        double apronWidthPx,
        double apronHeightPx,
        int apronHexRgb,
        boolean hasRastafarianHeadwrap,
        boolean isBabylonFree,
        boolean northWallPipeSafe
    ) {}

    private KitchenStaffPhysicsKernel() {}

    public static KitchenStaffRenderState evalPose(
        KitchenStaffRole role,
        double scale,
        double timeMs,
        double distToDishwasherNorthWallFt
    ) {
        double s = Math.max(0.1, scale);
        if (role == KitchenStaffRole.FEMALE_COOK) {
            return new KitchenStaffRenderState(
                Math.sin(timeMs * 0.005) * 2.0,
                40.0 * s,
                50.0 * s,
                24.0 * s,
                40.0 * s,
                0x4B0082,
                true,
                true,
                distToDishwasherNorthWallFt >= 3.0
            );
        }
        return new KitchenStaffRenderState(
            Math.cos(timeMs * 0.004) * 2.0,
            30.0 * s,
            45.0 * s,
            0.0,
            0.0,
            0xFFFFFF,
            false,
            true,
            distToDishwasherNorthWallFt >= 3.0
        );
    }

    public static boolean verifyEightCooksCompliant() {
        for (int i = 0; i < COOK_COUNT; i++) {
            KitchenStaffRenderState st = evalPose(KitchenStaffRole.FEMALE_COOK, 1.0, i * 125.0, 4.5);
            if (!st.isBabylonFree() || !st.hasRastafarianHeadwrap() || st.apronHexRgb() != 0x4B0082) {
                return false;
            }
        }
        return true;
    }
}
