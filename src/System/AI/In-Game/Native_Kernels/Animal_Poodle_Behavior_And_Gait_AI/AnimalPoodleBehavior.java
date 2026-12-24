// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.ai.animal;

public final class AnimalPoodleBehavior {
    public enum PoodleId {
        ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL,
        CLASSIC_WHITE_A, CLASSIC_WHITE_AA, OLGA_OLIVIA, PRISCILLA
    }
    public enum Lineage { CRAFTED, CLASSIC, BABYLONIAN }
    public enum NoseStandard { WARM_DRY_STD_A, COLD_WET_STD_C }
    public enum GaitAction {
        IDLE, NYHABINGHI_VERY_SLOW, NYHABINGHI_SLOW, TROT,
        GALLOP_123, STANDING_JUMP, RUNNING_JUMP, BABYLONIAN_JERKY
    }

    public record PoodleSpec(
        PoodleId id, Lineage lineage, NoseStandard nose,
        double barkBaseGain, double pettingGain, double gallopPeriodMs,
        double echoEarlyMs, double echoLateMs, double tailAngleDeg,
        boolean usesCraftedGallop, boolean usesCraftedJump, boolean defaultsToBowBark
    ) {}

    public record BehaviorInput(
        PoodleId poodleId, double speedFps, double stamina,
        boolean jumpRequested, boolean collarGrasped, boolean beingPetted,
        double baseYPx, double poodleYOffset, double riderYOffset, int tickIndex
    ) {}

    public record BehaviorDecision(
        GaitAction gait, double activePeriodMs, double headYPx, double torsoYPx,
        double tailAngleDeg, double pettingAudioGain, double chaoticJitterPx,
        boolean allowCraftedJumpSynth, boolean allowElegantGallopSynth
    ) {}

    private AnimalPoodleBehavior() {}

    public static boolean isBabylonian(PoodleId id) {
        return id == PoodleId.OLGA_OLIVIA || id == PoodleId.PRISCILLA;
    }

    public static PoodleSpec lookupSpec(PoodleId id) {
        return switch (id) {
            case ABIGAY -> new PoodleSpec(id, Lineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5125, 1.040, 400.0, 150.0, 300.0, 35.0, true, true, true);
            case ANNINNE_AMELIA -> new PoodleSpec(id, Lineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.040, 400.0, 120.0, 250.0, 45.0, true, true, true);
            case DYMOND -> new PoodleSpec(id, Lineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.040, 400.0, 150.0, 300.0, 38.0, true, true, true);
            case ABIGAIL -> new PoodleSpec(id, Lineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.050, 300.0, 150.0, 300.0, 36.0, true, true, true);
            case CLASSIC_WHITE_A -> new PoodleSpec(id, Lineage.CLASSIC, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.000, 400.0, 150.0, 300.0, 30.0, true, true, false);
            case CLASSIC_WHITE_AA -> new PoodleSpec(id, Lineage.CLASSIC, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.000, 300.0, 150.0, 300.0, 30.0, true, true, false);
            case OLGA_OLIVIA, PRISCILLA ->
                new PoodleSpec(id, Lineage.BABYLONIAN, NoseStandard.COLD_WET_STD_C, 0.3500, 0.800, 0.0, 0.0, 0.0, 12.0, false, false, false);
        };
    }

    public static double headYStable(double baseYPx, double poodleYOffset, double riderYOffset) {
        return (Double.isFinite(baseYPx) ? baseYPx : 0.0) + (Double.isFinite(poodleYOffset) ? poodleYOffset : 0.0);
    }

    private static double babylonianJitter(int tick) {
        int x = (tick * 0x9E3779B1) ^ 0x9E3779B9;
        x ^= (x >>> 16);
        return ((x & 15) - 7) * 0.85;
    }

    public static BehaviorDecision decideBehavior(BehaviorInput in) {
        PoodleSpec spec = lookupSpec(in.poodleId());
        double speed = Double.isFinite(in.speedFps()) && in.speedFps() > 0.0 ? in.speedFps() : 0.0;
        double baseY = Double.isFinite(in.baseYPx()) ? in.baseYPx() : 0.0;
        double poodleY = Double.isFinite(in.poodleYOffset()) ? in.poodleYOffset() : 0.0;
        double riderY = Double.isFinite(in.riderYOffset()) ? in.riderYOffset() : 0.0;
        double petGain = in.beingPetted() ? spec.pettingGain() : 0.0;

        if (spec.lineage() == Lineage.BABYLONIAN) {
            double jitter = speed > 0.1 ? babylonianJitter(in.tickIndex()) : 0.0;
            return new BehaviorDecision(
                speed > 0.1 ? GaitAction.BABYLONIAN_JERKY : GaitAction.IDLE,
                0.0, baseY + poodleY + jitter, baseY + poodleY + riderY * 0.5,
                spec.tailAngleDeg(), petGain, jitter, false, false
            );
        }

        double headY = headYStable(baseY, poodleY, riderY);
        double torsoY = baseY + poodleY + (in.collarGrasped() ? riderY * 0.35 : riderY * 0.20);

        if (in.jumpRequested() && spec.usesCraftedJump()) {
            return new BehaviorDecision(
                speed >= 8.0 ? GaitAction.RUNNING_JUMP : GaitAction.STANDING_JUMP,
                spec.gallopPeriodMs(), headY, torsoY, spec.tailAngleDeg(), petGain, 0.0,
                true, spec.usesCraftedGallop()
            );
        }

        GaitAction gait;
        double period;
        if (speed < 0.25) { gait = GaitAction.IDLE; period = 0.0; }
        else if (speed < 2.2) { gait = GaitAction.NYHABINGHI_VERY_SLOW; period = 920.0; }
        else if (speed < 4.8) { gait = GaitAction.NYHABINGHI_SLOW; period = 680.0; }
        else if (speed < 9.5 || in.stamina() < 0.12) { gait = GaitAction.TROT; period = 480.0; }
        else { gait = GaitAction.GALLOP_123; period = spec.gallopPeriodMs(); }

        return new BehaviorDecision(
            gait, period, headY, torsoY, spec.tailAngleDeg(), petGain, 0.0,
            spec.usesCraftedJump(), spec.usesCraftedGallop()
        );
    }
}
