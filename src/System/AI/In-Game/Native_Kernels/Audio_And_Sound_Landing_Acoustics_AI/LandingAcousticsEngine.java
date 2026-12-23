// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (Java)

package com.poodlerideadventure.ai.landing;

public final class LandingAcousticsEngine {
    public static final double FORE_LOAD_SHARE = 0.62;
    public static final double HIND_LOAD_SHARE = 0.38;

    public enum SurfaceId {
        HARDWOOD_OAK, HARDWOOD_CEDAR, MARBLE_POLISHED, TRAVERTINE_STONE,
        CERAMIC_TILE, PORCELAIN_GLAZED, PLUSH_CARPET, WOVEN_RUG,
        CONCRETE_SMOOTH, CONCRETE_BRUSHED, SLATE_DRY, SLATE_WET,
        STEEL_DECK, ELEVATOR_STEEL, GLASS_SKY_RAMP, LINOLEUM_KITCHEN,
        SHORT_GRASS, TALL_MEADOW_GRASS, PACKED_DIRT, LOOSE_SOIL,
        FINE_GRAVEL, COARSE_GRAVEL, DRY_SAND, WET_SAND,
        COBBLESTONE, BRICK_PAVER, WOOD_PORCH_HOLLOW, WOOD_BRIDGE_PLANK,
        AUTUMN_LEAVES, POWDER_SNOW, ICE_SHEET, GARDEN_MULCH
    }

    public record SurfaceSpec(
        SurfaceId id, double impedanceMRayl, double restitution, double frictionMu,
        double granularFactor, double hollowQ, double modalFreqHz, boolean outdoor
    ) {}

    public record LandingInput(
        SurfaceId surface, double verticalSpeedFps, double horizontalSpeedFps,
        double poodleMassLb, double riderMassLb, boolean runningJump,
        boolean babylonianCharacter, boolean gameplayPausedOrExiting
    ) {}

    public record LandingProfile(
        boolean allowed, boolean cancelled, double forelimbGain, double hindlimbGain,
        double hindlimbDelayMs, double brakingShearGain, double granularScatterGain,
        int granularBurstCount, double microSkidGain, double microSkidMs,
        double modalCenterHz, double modalQ, double lowpassCutoffHz
    ) {}

    private static final SurfaceSpec[] SURFACES = {
        new SurfaceSpec(SurfaceId.HARDWOOD_OAK,       2.90, 0.34, 0.56, 0.00, 3.8, 210.0, false),
        new SurfaceSpec(SurfaceId.HARDWOOD_CEDAR,     2.15, 0.31, 0.58, 0.00, 4.4, 185.0, false),
        new SurfaceSpec(SurfaceId.MARBLE_POLISHED,   15.20, 0.58, 0.22, 0.00, 1.4, 680.0, false),
        new SurfaceSpec(SurfaceId.TRAVERTINE_STONE,  11.80, 0.50, 0.44, 0.04, 1.6, 540.0, false),
        new SurfaceSpec(SurfaceId.CERAMIC_TILE,      12.40, 0.52, 0.38, 0.00, 1.8, 610.0, false),
        new SurfaceSpec(SurfaceId.PORCELAIN_GLAZED,  13.60, 0.55, 0.26, 0.00, 1.7, 660.0, false),
        new SurfaceSpec(SurfaceId.PLUSH_CARPET,       0.28, 0.08, 0.88, 0.05, 0.8,  95.0, false),
        new SurfaceSpec(SurfaceId.WOVEN_RUG,          0.42, 0.12, 0.82, 0.06, 1.0, 115.0, false),
        new SurfaceSpec(SurfaceId.CONCRETE_SMOOTH,    9.60, 0.48, 0.52, 0.02, 1.2, 460.0, false),
        new SurfaceSpec(SurfaceId.CONCRETE_BRUSHED,   9.20, 0.44, 0.72, 0.08, 1.2, 430.0, true),
        new SurfaceSpec(SurfaceId.SLATE_DRY,         11.10, 0.49, 0.48, 0.02, 1.5, 520.0, true),
        new SurfaceSpec(SurfaceId.SLATE_WET,         11.40, 0.46, 0.19, 0.12, 1.5, 560.0, true),
        new SurfaceSpec(SurfaceId.STEEL_DECK,        45.60, 0.62, 0.34, 0.00, 6.2, 740.0, false),
        new SurfaceSpec(SurfaceId.ELEVATOR_STEEL,    44.80, 0.60, 0.32, 0.00, 5.8, 710.0, false),
        new SurfaceSpec(SurfaceId.GLASS_SKY_RAMP,    14.50, 0.64, 0.24, 0.00, 4.9, 820.0, false),
        new SurfaceSpec(SurfaceId.LINOLEUM_KITCHEN,   1.85, 0.26, 0.42, 0.00, 1.6, 240.0, false),
        new SurfaceSpec(SurfaceId.SHORT_GRASS,        0.55, 0.14, 0.76, 0.18, 0.9, 125.0, true),
        new SurfaceSpec(SurfaceId.TALL_MEADOW_GRASS,  0.40, 0.10, 0.80, 0.34, 0.8, 110.0, true),
        new SurfaceSpec(SurfaceId.PACKED_DIRT,        1.45, 0.20, 0.68, 0.26, 1.1, 175.0, true),
        new SurfaceSpec(SurfaceId.LOOSE_SOIL,         0.72, 0.11, 0.64, 0.58, 0.9, 140.0, true),
        new SurfaceSpec(SurfaceId.FINE_GRAVEL,        1.90, 0.18, 0.54, 0.84, 1.1, 390.0, true),
        new SurfaceSpec(SurfaceId.COARSE_GRAVEL,      2.60, 0.22, 0.50, 0.96, 1.2, 440.0, true),
        new SurfaceSpec(SurfaceId.DRY_SAND,           0.62, 0.07, 0.58, 0.88, 0.7, 160.0, true),
        new SurfaceSpec(SurfaceId.WET_SAND,           1.65, 0.15, 0.62, 0.42, 0.9, 205.0, true),
        new SurfaceSpec(SurfaceId.COBBLESTONE,       10.40, 0.46, 0.60, 0.10, 1.4, 495.0, true),
        new SurfaceSpec(SurfaceId.BRICK_PAVER,        7.80, 0.41, 0.66, 0.08, 1.4, 420.0, true),
        new SurfaceSpec(SurfaceId.WOOD_PORCH_HOLLOW,  2.30, 0.33, 0.60, 0.04, 6.4, 155.0, true),
        new SurfaceSpec(SurfaceId.WOOD_BRIDGE_PLANK,  2.55, 0.35, 0.62, 0.05, 5.9, 170.0, true),
        new SurfaceSpec(SurfaceId.AUTUMN_LEAVES,      0.34, 0.09, 0.46, 0.92, 0.8, 290.0, true),
        new SurfaceSpec(SurfaceId.POWDER_SNOW,        0.22, 0.05, 0.36, 0.78, 0.6, 130.0, true),
        new SurfaceSpec(SurfaceId.ICE_SHEET,          3.50, 0.54, 0.09, 0.06, 2.6, 790.0, true),
        new SurfaceSpec(SurfaceId.GARDEN_MULCH,       0.48, 0.10, 0.70, 0.74, 0.9, 165.0, true)
    };

    private static double clamp(double v, double lo, double hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    public static double reflectionCoeff(double zPaw, double zSurface) {
        double zp = zPaw > 0.05 ? zPaw : 1.55;
        double zs = zSurface > 0.05 ? zSurface : 0.05;
        return Math.abs((zs - zp) / (zs + zp));
    }

    public static LandingProfile synthesize(LandingInput in) {
        if (in.babylonianCharacter()) {
            return new LandingProfile(false, false, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1.0, 1000.0);
        }
        if (in.gameplayPausedOrExiting()) {
            return new LandingProfile(false, true, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1.0, 1000.0);
        }
        SurfaceSpec spec = SURFACES[in.surface().ordinal()];
        double vVert = Math.abs(in.verticalSpeedFps());
        double vHoriz = Math.abs(in.horizontalSpeedFps());
        double mass = clamp(in.poodleMassLb() + in.riderMassLb(), 25.0, 320.0);
        double impact = clamp((vVert / 18.0) * Math.sqrt(mass / 120.0), 0.12, 1.35);
        double stiff = 0.65 + 0.55 * reflectionCoeff(1.55, spec.impedanceMRayl());

        double fore = clamp(impact * FORE_LOAD_SHARE * stiff * 1.30, 0.08, 1.00);
        double hind = clamp(impact * HIND_LOAD_SHARE * stiff * 1.30, 0.05, 0.85);
        double delay = clamp((in.runningJump() ? 44.0 : 72.0) - clamp(vHoriz * 1.15, 0.0, 28.0), 32.0, 95.0);
        double horizNorm = clamp(vHoriz / 24.0, 0.0, 1.25);
        double shear = clamp(spec.frictionMu() * horizNorm * impact * 0.72, 0.0, 0.90);

        double scatter = spec.granularFactor() * (0.55 * impact + 0.45 * horizNorm);
        int bursts = scatter > 0.08 ? (int) clamp(Math.round(2.0 + scatter * 9.0), 2.0, 12.0) : 0;

        double skidGain = 0.0, skidMs = 0.0;
        if (spec.frictionMu() < 0.30 && vHoriz > 4.0) {
            double slip = (0.30 - spec.frictionMu()) / 0.30;
            skidGain = clamp(slip * horizNorm * 0.85, 0.05, 0.80);
            skidMs = clamp(55.0 + slip * vHoriz * 8.5, 55.0, 240.0);
        }

        double modalHz = spec.modalFreqHz() * (0.94 + 0.12 * clamp(impact, 0.0, 1.0));
        double lpf = clamp(900.0 + spec.impedanceMRayl() * 240.0 + spec.granularFactor() * 2800.0, 950.0, 11500.0);
        return new LandingProfile(true, false, fore, hind, delay, shear, clamp(scatter, 0.0, 0.95), bursts, skidGain, skidMs, modalHz, spec.hollowQ(), lpf);
    }
}
