// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.jump;

public final class PoodleJumpSurfaceSolver {
    public static final double GRAVITY_MPS2 = 9.80665;
    public static final double FORELIMB_SHARE = 0.62;
    public static final double HINDLIMB_SHARE = 0.38;
    public static final double V_REF_MPS = 8.60;

    public enum JumpKind { STANDING, STANDARD_FORWARD, RUNNING }

    public enum SurfaceId {
        FOYER_MARBLE, PORCELAIN, OAK_HARDWOOD, PINE_PLANK, SLATE_STONE, GRANITE,
        BRICK_COURTYARD, GRASS_MEADOW, GARDEN_MULCH, PACKED_DIRT, LOOSE_GRAVEL, SAND,
        SNOW_PACK, ICE_SHEET, MUD, CARPET_LOW, CARPET_PLUSH, RUBBER_MAT,
        STEEL_ELEVATOR, TARCIST_SKY_RAMP, CONCRETE, COBBLESTONE, MOSSY_STONE,
        TERRACOTTA_TILE, CORK_FLOOR, BAMBOO, ASPHALT, PEBBLES, WET_LEAVES,
        SHALLOW_WATER, WOODEN_DOCK, VELOUR_CUSHION
    }

    public record SurfaceMaterial(
        SurfaceId id, double impedanceRayl1e6, double restitution, double frictionMu,
        double modalDamping, boolean indoor, boolean granular, boolean slick
    ) {}

    public record JumpLaunchSpec(
        JumpKind kind, double vx0Mps, double vy0Mps,
        double apexHeightM, double flightTimeS, double horizontalRangeM
    ) {}

    public record LandingPhysics(
        SurfaceId surface, double touchdownVyMps, double touchdownVxMps,
        double forelimbEnergyJ, double hindlimbEnergyJ, double hindlimbDelayS,
        double hertzianPeakN, double brakingShearN, boolean microSkidRisk, boolean granularScatterActive
    ) {}

    private static final SurfaceMaterial[] REGISTRY = {
        new SurfaceMaterial(SurfaceId.FOYER_MARBLE, 10.50, 0.42, 0.34, 0.08, true, false, true),
        new SurfaceMaterial(SurfaceId.PORCELAIN, 9.80, 0.40, 0.38, 0.09, true, false, true),
        new SurfaceMaterial(SurfaceId.OAK_HARDWOOD, 2.90, 0.32, 0.62, 0.22, true, false, false),
        new SurfaceMaterial(SurfaceId.PINE_PLANK, 2.20, 0.28, 0.64, 0.26, true, false, false),
        new SurfaceMaterial(SurfaceId.SLATE_STONE, 11.20, 0.44, 0.56, 0.07, true, false, false),
        new SurfaceMaterial(SurfaceId.GRANITE, 13.80, 0.46, 0.58, 0.06, false, false, false),
        new SurfaceMaterial(SurfaceId.BRICK_COURTYARD, 7.40, 0.35, 0.72, 0.14, false, false, false),
        new SurfaceMaterial(SurfaceId.GRASS_MEADOW, 0.65, 0.12, 0.78, 0.64, false, false, false),
        new SurfaceMaterial(SurfaceId.GARDEN_MULCH, 0.42, 0.06, 0.74, 0.78, false, true, false),
        new SurfaceMaterial(SurfaceId.PACKED_DIRT, 1.85, 0.16, 0.75, 0.48, false, true, false),
        new SurfaceMaterial(SurfaceId.LOOSE_GRAVEL, 1.35, 0.10, 0.66, 0.68, false, true, false),
        new SurfaceMaterial(SurfaceId.SAND, 0.92, 0.05, 0.62, 0.82, false, true, false),
        new SurfaceMaterial(SurfaceId.SNOW_PACK, 0.58, 0.07, 0.44, 0.76, false, true, false),
        new SurfaceMaterial(SurfaceId.ICE_SHEET, 3.10, 0.48, 0.09, 0.05, false, false, true),
        new SurfaceMaterial(SurfaceId.MUD, 0.75, 0.04, 0.38, 0.86, false, true, false),
        new SurfaceMaterial(SurfaceId.CARPET_LOW, 0.85, 0.14, 0.84, 0.58, true, false, false),
        new SurfaceMaterial(SurfaceId.CARPET_PLUSH, 0.48, 0.09, 0.88, 0.74, true, false, false),
        new SurfaceMaterial(SurfaceId.RUBBER_MAT, 1.45, 0.36, 0.92, 0.44, true, false, false),
        new SurfaceMaterial(SurfaceId.STEEL_ELEVATOR, 45.00, 0.52, 0.48, 0.04, true, false, false),
        new SurfaceMaterial(SurfaceId.TARCIST_SKY_RAMP, 18.40, 0.39, 0.68, 0.11, true, false, false),
        new SurfaceMaterial(SurfaceId.CONCRETE, 8.10, 0.38, 0.76, 0.10, false, false, false),
        new SurfaceMaterial(SurfaceId.COBBLESTONE, 9.10, 0.36, 0.70, 0.12, false, false, false),
        new SurfaceMaterial(SurfaceId.MOSSY_STONE, 4.60, 0.24, 0.46, 0.32, false, false, false),
        new SurfaceMaterial(SurfaceId.TERRACOTTA_TILE, 6.90, 0.34, 0.54, 0.15, true, false, false),
        new SurfaceMaterial(SurfaceId.CORK_FLOOR, 0.72, 0.22, 0.79, 0.54, true, false, false),
        new SurfaceMaterial(SurfaceId.BAMBOO, 3.15, 0.33, 0.58, 0.20, true, false, false),
        new SurfaceMaterial(SurfaceId.ASPHALT, 7.80, 0.37, 0.80, 0.12, false, false, false),
        new SurfaceMaterial(SurfaceId.PEBBLES, 2.10, 0.15, 0.60, 0.56, false, true, false),
        new SurfaceMaterial(SurfaceId.WET_LEAVES, 0.52, 0.08, 0.28, 0.68, false, false, true),
        new SurfaceMaterial(SurfaceId.SHALLOW_WATER, 1.48, 0.02, 0.24, 0.90, false, false, true),
        new SurfaceMaterial(SurfaceId.WOODEN_DOCK, 2.55, 0.30, 0.65, 0.25, false, false, false),
        new SurfaceMaterial(SurfaceId.VELOUR_CUSHION, 0.36, 0.11, 0.85, 0.80, true, false, false)
    };

    private PoodleJumpSurfaceSolver() {}

    public static SurfaceMaterial getSurface(SurfaceId id) {
        return REGISTRY[id.ordinal()];
    }

    public static JumpLaunchSpec computeLaunch(JumpKind kind, boolean isCraftedPoodle, double gaitPeriodMs) {
        if (!isCraftedPoodle) return new JumpLaunchSpec(kind, 0.0, 0.0, 0.0, 0.0, 0.0);
        double boost = (gaitPeriodMs > 100.0 && gaitPeriodMs <= 310.0) ? 1.08 : 1.0;
        double vx0 = switch (kind) {
            case STANDING -> 0.0;
            case STANDARD_FORWARD -> 4.20 * boost;
            case RUNNING -> V_REF_MPS * boost;
        };
        double vy0 = switch (kind) {
            case STANDING -> 4.35 * boost;
            case STANDARD_FORWARD -> 4.80 * boost;
            case RUNNING -> 5.60 * boost;
        };
        double apex = (vy0 * vy0) / (2.0 * GRAVITY_MPS2);
        double flight = (2.0 * vy0) / GRAVITY_MPS2;
        return new JumpLaunchSpec(kind, vx0, vy0, apex, flight, vx0 * flight);
    }

    public static LandingPhysics computeLanding(
        JumpLaunchSpec launch, SurfaceId id, double massKg, double gaitPeriodMs, boolean guard
    ) {
        if (guard || launch.vy0Mps <= 0.0) {
            return new LandingPhysics(id, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, false, false);
        }
        SurfaceMaterial mat = getSurface(id);
        double m = massKg > 2.0 ? massKg : 14.5;
        double tg = gaitPeriodMs > 100.0 ? gaitPeriodMs * 0.001 : 0.400;
        double ke = 0.5 * m * launch.vy0Mps * launch.vy0Mps;
        double stiffness = (0.4 + 0.12 * mat.impedanceRayl1e6) * (1.0 - 0.55 * mat.modalDamping);
        double peak = m * GRAVITY_MPS2 + Math.sqrt(Math.max(0.0, ke * 650.0 * stiffness));
        double shear = mat.frictionMu * peak * Math.min(1.0, launch.vx0Mps / V_REF_MPS);
        return new LandingPhysics(
            id, launch.vy0Mps, launch.vx0Mps, FORELIMB_SHARE * ke, HINDLIMB_SHARE * ke,
            tg * (0.115 + 0.085 * (launch.vx0Mps / V_REF_MPS)),
            peak, shear, mat.slick && launch.vx0Mps > 2.5, mat.granular
        );
    }
}
