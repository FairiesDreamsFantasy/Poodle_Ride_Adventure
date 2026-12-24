// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (Java)

package com.poodlerideadventure.systemai.manorfacility;

public final class PraAiManorFacility {

    public static final int START_LEVEL_ID = 0;
    public static final double SKY_RAMP_WIDTH_FT = 19.5;
    public static final int ELEVATOR_MIN_FLOOR = 0;
    public static final int ELEVATOR_MAX_FLOOR = 5;
    public static final double FLOOR_HEIGHT_FT = 14.0;

    public enum ElevatorState { IDLE_CLOSED, OPENING, OPEN_HOLD, CLOSING, MOVING }
    public enum ManorZone { FOYER, SKY_RAMP, DISHWASHER_ROOM, TEA_ROOM, RUGGED_PLAY_FIELD, SIMULATED_GARDEN, LOBBY_ELEVATOR }

    public record PlumbingConfig(
        boolean redValveOn,
        double supplyTempC,
        double ambientTempC,
        double pipeLengthFt,
        double insulationRValue,
        int activeDishwashers,
        double supplyPressurePsi
    ) {}

    public record PlumbingReport(
        boolean valveRendersOn,
        double deliveredTempC,
        double thermalLossC,
        double flowPerUnitGpm,
        double totalFlowGpm,
        boolean pressureSafe,
        boolean thermalEfficient
    ) {}

    public record ManorIntegrity(
        boolean startingLevelIsZero,
        boolean skyRampExactWidth,
        boolean elevatorInNeQuadrant,
        boolean dishwasherValveOn,
        boolean allProtectedCraftsValid
    ) {}

    private ElevatorState state = ElevatorState.IDLE_CLOSED;
    private int currentFloor;
    private int targetFloor;
    private double altitudeFt;
    private double velocityFtS = 0.0;
    private double doorOpenRatio = 0.0;
    private double holdTimerSec = 0.0;
    private boolean emitFloorBeep = false;
    private double beepFreqHz;
    private double motorHumGain = 0.0;
    private double motorHumFreqHz = 60.0;

    public PraAiManorFacility(int initialFloor) {
        this.currentFloor = Math.max(ELEVATOR_MIN_FLOOR, Math.min(ELEVATOR_MAX_FLOOR, initialFloor));
        this.targetFloor = this.currentFloor;
        this.altitudeFt = this.currentFloor * FLOOR_HEIGHT_FT;
        this.beepFreqHz = 880.0 + 55.0 * this.currentFloor;
    }

    public ElevatorState state() { return state; }
    public int currentFloor() { return currentFloor; }
    public double altitudeFt() { return altitudeFt; }
    public double doorOpenRatio() { return doorOpenRatio; }
    public boolean emitFloorBeep() { return emitFloorBeep; }
    public double beepFreqHz() { return beepFreqHz; }
    public double motorHumGain() { return motorHumGain; }
    public double motorHumFreqHz() { return motorHumFreqHz; }

    public boolean callElevator(int requestedFloor) {
        if (requestedFloor < ELEVATOR_MIN_FLOOR || requestedFloor > ELEVATOR_MAX_FLOOR) return false;
        targetFloor = requestedFloor;
        if (currentFloor == requestedFloor && (state == ElevatorState.IDLE_CLOSED || state == ElevatorState.CLOSING)) {
            state = ElevatorState.OPENING;
        } else if (currentFloor != requestedFloor) {
            if (state == ElevatorState.OPEN_HOLD || state == ElevatorState.OPENING) state = ElevatorState.CLOSING;
            else if (state == ElevatorState.IDLE_CLOSED) state = ElevatorState.MOVING;
        }
        return true;
    }

    public void stepElevator(double dtSec) {
        if (dtSec <= 0.0) return;
        final double doorSpeed = 0.85, holdDuration = 3.5, maxSpeed = 10.5, accel = 14.0;
        emitFloorBeep = false;

        switch (state) {
            case IDLE_CLOSED -> {
                velocityFtS = 0.0; motorHumGain = 0.0;
                if (targetFloor != currentFloor) state = ElevatorState.MOVING;
            }
            case OPENING -> {
                velocityFtS = 0.0; motorHumGain = 0.08; motorHumFreqHz = 92.0;
                doorOpenRatio += doorSpeed * dtSec;
                if (doorOpenRatio >= 1.0) {
                    doorOpenRatio = 1.0; holdTimerSec = holdDuration;
                    state = ElevatorState.OPEN_HOLD; motorHumGain = 0.0;
                }
            }
            case OPEN_HOLD -> {
                velocityFtS = 0.0; motorHumGain = 0.0;
                holdTimerSec -= dtSec;
                if (holdTimerSec <= 0.0 || targetFloor != currentFloor) {
                    holdTimerSec = 0.0; state = ElevatorState.CLOSING;
                }
            }
            case CLOSING -> {
                velocityFtS = 0.0; motorHumGain = 0.08; motorHumFreqHz = 86.0;
                doorOpenRatio -= doorSpeed * dtSec;
                if (doorOpenRatio <= 0.0) {
                    doorOpenRatio = 0.0; motorHumGain = 0.0;
                    state = targetFloor != currentFloor ? ElevatorState.MOVING : ElevatorState.IDLE_CLOSED;
                }
            }
            case MOVING -> {
                double targetAlt = targetFloor * FLOOR_HEIGHT_FT;
                double delta = targetAlt - altitudeFt;
                double dist = Math.abs(delta);
                double dir = delta >= 0.0 ? 1.0 : -1.0;
                double speed = Math.abs(velocityFtS);
                double brakeDist = (speed * speed) / (2.0 * accel);
                speed = dist <= brakeDist + 0.25
                    ? Math.max(1.2, speed - accel * dtSec)
                    : Math.min(maxSpeed, speed + accel * dtSec);
                double stepFt = speed * dtSec;
                int prevFloor = (int) Math.round(altitudeFt / FLOOR_HEIGHT_FT);
                if (stepFt >= dist) {
                    altitudeFt = targetAlt; velocityFtS = 0.0; currentFloor = targetFloor;
                    emitFloorBeep = true; beepFreqHz = 880.0 + 55.0 * currentFloor;
                    motorHumGain = 0.0; state = ElevatorState.OPENING;
                } else {
                    altitudeFt += dir * stepFt; velocityFtS = dir * speed;
                    int newFloor = (int) Math.round(altitudeFt / FLOOR_HEIGHT_FT);
                    if (newFloor != prevFloor) {
                        currentFloor = Math.max(ELEVATOR_MIN_FLOOR, Math.min(ELEVATOR_MAX_FLOOR, newFloor));
                        emitFloorBeep = true; beepFreqHz = 740.0 + 45.0 * currentFloor;
                    }
                    motorHumGain = 0.14 + 0.12 * (speed / maxSpeed);
                    motorHumFreqHz = 58.0 + 24.0 * (speed / maxSpeed);
                }
            }
        }
    }

    public static boolean isNeCorner(double xFt, double yFt, double lobbyWFt, double lobbyHFt) {
        return lobbyWFt > 0.0 && lobbyHFt > 0.0 && xFt >= 0.65 * lobbyWFt && xFt <= lobbyWFt && yFt >= 0.0 && yFt <= 0.35 * lobbyHFt;
    }

    public static PlumbingReport evaluateDishwasherPipes(PlumbingConfig cfg) {
        int units = Math.max(0, Math.min(8, cfg.activeDishwashers()));
        if (!cfg.redValveOn()) return new PlumbingReport(false, cfg.ambientTempC(), 0.0, 0.0, 0.0, true, false);
        double rVal = Math.max(0.5, cfg.insulationRValue());
        double lenFt = Math.max(0.0, cfg.pipeLengthFt());
        double pressure = Math.max(0.0, cfg.supplyPressurePsi());
        double delivered = cfg.ambientTempC() + (cfg.supplyTempC() - cfg.ambientTempC()) * Math.exp(-(0.028 / rVal) * lenFt);
        double loss = cfg.supplyTempC() - delivered;
        double baseGpm = 2.4 * Math.sqrt(pressure / 50.0);
        double perUnit = units == 0 ? 0.0 : Math.min(2.2, (baseGpm * 1.85) / (0.85 + units));
        return new PlumbingReport(true, delivered, loss, perUnit, perUnit * units,
            pressure >= 35.0 && pressure <= 80.0, loss <= 4.5 && delivered >= 52.0);
    }

    public static boolean zoneIsOutdoor(ManorZone zone) {
        return zone == ManorZone.RUGGED_PLAY_FIELD || zone == ManorZone.SIMULATED_GARDEN;
    }

    public static ManorIntegrity auditLevel0(
        int startLevel, double skyRampFt, double elevX, double elevY,
        double lobbyW, double lobbyH, boolean valveOn
    ) {
        boolean s0 = startLevel == START_LEVEL_ID;
        boolean ramp = Math.abs(skyRampFt - SKY_RAMP_WIDTH_FT) <= 1e-6;
        boolean ne = isNeCorner(elevX, elevY, lobbyW, lobbyH);
        return new ManorIntegrity(s0, ramp, ne, valveOn, s0 && ramp && ne && valveOn);
    }
}
