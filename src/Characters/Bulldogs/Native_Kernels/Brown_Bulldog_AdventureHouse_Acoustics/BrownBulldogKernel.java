// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.bulldog;

public final class BrownBulldogKernel {
    public static final double PRA_BLD_HEIGHT_INCHES = 15.0;
    public static final double PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT = 200.0;
    public static final double PRA_BLD_DOOR_THRESHOLD_MIN_FT = 30.0;
    public static final double PRA_BLD_DOOR_THRESHOLD_MAX_FT = 40.0;

    public record PraBldNpcAcousticProfile(
        double shoulderHeightFt,
        double chestBarkF0Hz,
        double throatFormantHz,
        double noseMoistureWet01,
        double noseSpecularGlint,
        boolean teaRoomY200PathClear,
        boolean separateFromPoodleBow
    ) {}

    private BrownBulldogKernel() {}

    public static PraBldNpcAcousticProfile evalNpc(
        double npcYFt,
        double excitation01,
        double roomAbsorptionAlpha
    ) {
        double exc = Math.max(0.0, Math.min(1.0, excitation01));
        double alpha = Math.max(0.05, Math.min(0.98, roomAbsorptionAlpha));

        return new PraBldNpcAcousticProfile(
            PRA_BLD_HEIGHT_INCHES / 12.0,
            320.0 + exc * 45.0,
            640.0 + exc * 90.0,
            0.88,
            0.82 * (1.0 - alpha * 0.15),
            Math.abs(npcYFt - PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT) >= 18.0,
            true
        );
    }

    public static boolean verifyInvariants() {
        PraBldNpcAcousticProfile sample = evalNpc(150.0, 0.5, 0.25);
        return Math.abs(PRA_BLD_HEIGHT_INCHES - 15.0) <= 1e-9
            && sample.separateFromPoodleBow()
            && sample.teaRoomY200PathClear()
            && sample.noseMoistureWet01() >= 0.8;
    }
}
