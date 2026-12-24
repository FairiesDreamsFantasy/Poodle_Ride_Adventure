// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.terramechanics;

public final class PoodlePawDisplacement {
    public static final int ANNINNE_PAD_RGB = 0xB83A14;

    public enum GroundClass { STONE_RIGID, HARDWOOD, TURF, PACKED_DIRT, SAND_MULCH, MUD, SNOW, SHALLOW_WATER }
    public record BekkerSoilParams(GroundClass ground, double kc, double kphi, double expN, double retention, boolean splashes) {}
    public record PawImpression(GroundClass ground, double sinkageMm, double contactPressureKpa, double padRoundness, int padHexRgb, double scatterVelocityMps, boolean stamped) {}

    private static final BekkerSoilParams[] SOILS = {
        new BekkerSoilParams(GroundClass.STONE_RIGID, 1800, 24000, 1.00, 0.00, false),
        new BekkerSoilParams(GroundClass.HARDWOOD, 1200, 16000, 1.00, 0.02, false),
        new BekkerSoilParams(GroundClass.TURF, 35, 720, 0.85, 0.35, false),
        new BekkerSoilParams(GroundClass.PACKED_DIRT, 28, 540, 0.82, 0.55, false),
        new BekkerSoilParams(GroundClass.SAND_MULCH, 6.4, 180, 1.10, 0.82, false),
        new BekkerSoilParams(GroundClass.MUD, 4.2, 68, 0.68, 0.94, true),
        new BekkerSoilParams(GroundClass.SNOW, 5.1, 115, 1.25, 0.90, false),
        new BekkerSoilParams(GroundClass.SHALLOW_WATER, 1.2, 24, 0.55, 0.05, true)
    };

    private PoodlePawDisplacement() {}

    public static PawImpression computeImpression(GroundClass gc, double normalForceN, double pawWidthM, boolean isAnninne, boolean pauseGuard) {
        double roundness = isAnninne ? 0.94 : 0.72;
        int rgb = isAnninne ? ANNINNE_PAD_RGB : 0x2B2420;
        if (pauseGuard || normalForceN <= 0.0) return new PawImpression(gc, 0, 0, roundness, rgb, 0, false);
        BekkerSoilParams soil = SOILS[gc.ordinal()];
        double b = Math.max(0.025, Math.min(0.14, pawWidthM));
        double pKpa = (normalForceN / (b * b * 1.12)) * 0.001;
        double modEq = Math.max(1.0, soil.kc / b + soil.kphi);
        double zMm = Math.min(34.0, Math.pow(Math.max(0.0, pKpa / modEq), 1.0 / Math.max(0.35, soil.expN)) * 1000.0);
        double eff = zMm * (0.25 + 0.75 * soil.retention);
        double scatter = soil.splashes ? Math.min(3.8, 0.14 * Math.sqrt(normalForceN)) : soil.retention * Math.min(2.2, 0.06 * Math.sqrt(normalForceN));
        return new PawImpression(gc, eff, pKpa, roundness, rgb, scatter, eff > 0.15 || soil.splashes);
    }
}
