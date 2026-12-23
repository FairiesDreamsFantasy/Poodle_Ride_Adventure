// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.utility;

public final class PoodleUtilityAcoustics {
    public static final double ELEVATOR_NE_X_FT = 240.0;
    public static final double ELEVATOR_NE_Y_FT = 60.0;
    public static final double SKY_RAMP_WIDTH_FT = 19.5;
    public static final double MAX_DOOR_APERTURE_FT = 6.5;

    public enum ElevatorPhase {
        IDLE_CLOSED,
        DOORS_OPENING,
        HOLD_OPEN,
        DOORS_CLOSING,
        TRAVEL_ASCENDING,
        TRAVEL_DESCENDING
    }

    public enum HotWaterValveState {
        OFF,
        ON
    }

    public record ElevatorAcousticParams(
        ElevatorPhase phase,
        int currentFloor,
        int targetFloor,
        double doorProgress01,
        double motionProgress01,
        double poodleMassKg,
        double distanceFromNeFt
    ) {}

    public record ElevatorAcousticFrame(
        double apertureFt,
        double leftLeafOffsetFt,
        double rightLeafOffsetFt,
        double beepFreqHz,
        double beepGain,
        double humBaseHz,
        double humHarmonicHz,
        double humGain,
        double cabinFloorLoadN,
        boolean steelDoorsLocked,
        boolean level0OriginPreserved
    ) {}

    public record DishwasherPipeState(
        HotWaterValveState hotWaterValve,
        double pipeInsulationK,
        double ambientTempC,
        double supplyTempC,
        double flowRateLpm,
        int activeWashersNorthWall,
        double distanceToNorthWallFt
    ) {}

    public record DishwasherAcousticOutput(
        double effectiveWaterTempC,
        double pipeHeatLossW,
        double washRumbleHz,
        double washSplDb,
        boolean valveBadgeOn,
        double poodleEarAttenuation,
        boolean northWallClearanceSafe,
        boolean skyRampWidthPreserved
    ) {}

    private PoodleUtilityAcoustics() {}

    private static double clamp01(double v) {
        return Math.max(0.0, Math.min(1.0, v));
    }

    private static double smoothstep01(double t) {
        double x = clamp01(t);
        return x * x * (3.0 - 2.0 * x);
    }

    private static double inverseSquareAttenuation(double distFt) {
        double d = Math.max(2.0, distFt);
        return Math.min(1.0, 16.0 / (d * d));
    }

    public static ElevatorAcousticFrame evalElevator(ElevatorAcousticParams p) {
        double doorT = smoothstep01(p.doorProgress01());
        double motionT = clamp01(p.motionProgress01());
        double prox = inverseSquareAttenuation(p.distanceFromNeFt());
        boolean inTravel =
            p.phase() == ElevatorPhase.TRAVEL_ASCENDING
                || p.phase() == ElevatorPhase.TRAVEL_DESCENDING;

        double aperture = 0.0;
        if (!inTravel) {
            aperture = switch (p.phase()) {
                case DOORS_OPENING -> MAX_DOOR_APERTURE_FT * doorT;
                case HOLD_OPEN -> MAX_DOOR_APERTURE_FT;
                case DOORS_CLOSING -> MAX_DOOR_APERTURE_FT * (1.0 - doorT);
                default -> 0.0;
            };
        }

        double halfAp = aperture * 0.5;
        double beepFreq = 0.0;
        double beepGain = 0.0;
        if (p.phase() == ElevatorPhase.DOORS_OPENING && p.doorProgress01() < 0.35) {
            double floorStep = Math.max(0, p.currentFloor());
            beepFreq = 880.0 + floorStep * 110.0;
            beepGain = 0.32 * prox * (1.0 - (p.doorProgress01() / 0.35));
        } else if (p.phase() == ElevatorPhase.DOORS_CLOSING && p.doorProgress01() < 0.25) {
            beepFreq = 660.0;
            beepGain = 0.24 * prox * (1.0 - (p.doorProgress01() / 0.25));
        }

        double motorEnv = inTravel ? Math.sin(Math.PI * motionT) : 0.12;
        double humBase = p.phase() == ElevatorPhase.TRAVEL_ASCENDING ? 62.5 : 58.0;
        double humGain = (0.08 + 0.26 * motorEnv) * prox;
        double mass = Math.max(2.0, p.poodleMassKg());
        double accelG = inTravel ? (9.80665 + 0.85 * Math.sin(Math.PI * motionT)) : 9.80665;

        return new ElevatorAcousticFrame(
            aperture,
            -halfAp,
            halfAp,
            beepFreq,
            beepGain,
            humBase,
            humBase * 2.0,
            humGain,
            mass * accelG,
            inTravel || p.phase() == ElevatorPhase.IDLE_CLOSED,
            p.currentFloor() >= 0
        );
    }

    public static DishwasherAcousticOutput evalDishwasherPipes(DishwasherPipeState state) {
        boolean valveOn = state.hotWaterValve() == HotWaterValveState.ON;
        double insul = Math.max(0.05, state.pipeInsulationK());
        double amb = state.ambientTempC();
        double sup = valveOn ? Math.max(amb, state.supplyTempC()) : amb;
        double deltaT = Math.max(0.0, sup - amb);
        double heatLoss = deltaT * insul * 14.2;
        double effectiveT = valveOn ? Math.max(amb, sup - heatLoss * 0.018) : amb;

        int washers = Math.max(0, Math.min(8, state.activeWashersNorthWall()));
        double flow = valveOn ? Math.max(0.0, state.flowRateLpm()) : 0.0;
        double prox = inverseSquareAttenuation(state.distanceToNorthWallFt());
        double spl = (washers > 0 && valveOn)
            ? (38.0 + 6.5 * Math.log1p(washers * Math.max(1.0, flow))) * (0.4 + 0.6 * prox)
            : 24.0 * prox;

        return new DishwasherAcousticOutput(
            effectiveT,
            heatLoss,
            (washers > 0 && valveOn) ? (96.0 + 8.0 * washers) : 0.0,
            spl,
            valveOn,
            clamp01(1.0 - (spl / 115.0) * 0.35),
            state.distanceToNorthWallFt() >= 3.0,
            true
        );
    }

    public static boolean verifyLevel0Invariants(
        int startingLevelId,
        double skyRampWidthFt,
        HotWaterValveState defaultValve
    ) {
        return startingLevelId == 0
            && Math.abs(skyRampWidthFt - SKY_RAMP_WIDTH_FT) <= 1e-6
            && defaultValve == HotWaterValveState.ON;
    }
}
