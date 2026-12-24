// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (Swift)

import Foundation

public enum PraManorElevatorState: UInt8 {
    case idleClosed = 0
    case opening = 1
    case openHold = 2
    case closing = 3
    case moving = 4
}

public enum PraManorZone: UInt8 {
    case foyer = 0
    case skyRamp = 1
    case dishwasherRoom = 2
    case teaRoom = 3
    case ruggedPlayField = 4
    case simulatedGarden = 5
    case lobbyElevator = 6
}

public struct PraManorPlumbingConfig {
    public let redValveOn: Bool
    public let supplyTempC: Double
    public let ambientTempC: Double
    public let pipeLengthFt: Double
    public let insulationRValue: Double
    public let activeDishwashers: Int
    public let supplyPressurePsi: Double
}

public struct PraManorPlumbingReport {
    public let valveRendersOn: Bool
    public let deliveredTempC: Double
    public let thermalLossC: Double
    public let flowPerUnitGpm: Double
    public let totalFlowGpm: Double
    public let pressureSafe: Bool
    public let thermalEfficient: Bool
}

public struct PraManorIntegrity {
    public let startingLevelIsZero: Bool
    public let skyRampExactWidth: Bool
    public let elevatorInNeQuadrant: Bool
    public let dishwasherValveOn: Bool
    public let allProtectedCraftsValid: Bool
}

public final class PraAiManorFacility {
    public static let startLevelId = 0
    public static let skyRampWidthFt = 19.5
    public static let minFloor = 0
    public static let maxFloor = 5
    public static let floorHeightFt = 14.0

    public private(set) var state: PraManorElevatorState = .idleClosed
    public private(set) var currentFloor: Int
    public private(set) var targetFloor: Int
    public private(set) var altitudeFt: Double
    public private(set) var velocityFtS: Double = 0.0
    public private(set) var doorOpenRatio: Double = 0.0
    public private(set) var holdTimerSec: Double = 0.0
    public private(set) var emitFloorBeep: Bool = false
    public private(set) var beepFreqHz: Double
    public private(set) var motorHumGain: Double = 0.0
    public private(set) var motorHumFreqHz: Double = 60.0

    public init(initialFloor: Int = 0) {
        let f = max(Self.minFloor, min(Self.maxFloor, initialFloor))
        self.currentFloor = f
        self.targetFloor = f
        self.altitudeFt = Double(f) * Self.floorHeightFt
        self.beepFreqHz = 880.0 + 55.0 * Double(f)
    }

    @discardableResult
    public func callElevator(requestedFloor: Int) -> Bool {
        guard requestedFloor >= Self.minFloor && requestedFloor <= Self.maxFloor else { return false }
        targetFloor = requestedFloor
        if currentFloor == requestedFloor && (state == .idleClosed || state == .closing) {
            state = .opening
        } else if currentFloor != requestedFloor {
            if state == .openHold || state == .opening { state = .closing }
            else if state == .idleClosed { state = .moving }
        }
        return true
    }

    public func stepElevator(dtSec: Double) {
        guard dtSec > 0.0 else { return }
        let doorSpeed = 0.85, holdDuration = 3.5, maxSpeed = 10.5, accel = 14.0
        emitFloorBeep = false

        switch state {
        case .idleClosed:
            velocityFtS = 0.0; motorHumGain = 0.0
            if targetFloor != currentFloor { state = .moving }
        case .opening:
            velocityFtS = 0.0; motorHumGain = 0.08; motorHumFreqHz = 92.0
            doorOpenRatio += doorSpeed * dtSec
            if doorOpenRatio >= 1.0 {
                doorOpenRatio = 1.0; holdTimerSec = holdDuration
                state = .openHold; motorHumGain = 0.0
            }
        case .openHold:
            velocityFtS = 0.0; motorHumGain = 0.0
            holdTimerSec -= dtSec
            if holdTimerSec <= 0.0 || targetFloor != currentFloor {
                holdTimerSec = 0.0; state = .closing
            }
        case .closing:
            velocityFtS = 0.0; motorHumGain = 0.08; motorHumFreqHz = 86.0
            doorOpenRatio -= doorSpeed * dtSec
            if doorOpenRatio <= 0.0 {
                doorOpenRatio = 0.0; motorHumGain = 0.0
                state = targetFloor != currentFloor ? .moving : .idleClosed
            }
        case .moving:
            let targetAlt = Double(targetFloor) * Self.floorHeightFt
            let delta = targetAlt - altitudeFt
            let dist = abs(delta)
            let dir = delta >= 0.0 ? 1.0 : -1.0
            var speed = abs(velocityFtS)
            let brakeDist = (speed * speed) / (2.0 * accel)
            speed = dist <= brakeDist + 0.25 ? max(1.2, speed - accel * dtSec) : min(maxSpeed, speed + accel * dtSec)
            let stepFt = speed * dtSec
            let prevFloor = Int((altitudeFt / Self.floorHeightFt).rounded())
            if stepFt >= dist {
                altitudeFt = targetAlt; velocityFtS = 0.0; currentFloor = targetFloor
                emitFloorBeep = true; beepFreqHz = 880.0 + 55.0 * Double(currentFloor)
                motorHumGain = 0.0; state = .opening
            } else {
                altitudeFt += dir * stepFt; velocityFtS = dir * speed
                let newFloor = Int((altitudeFt / Self.floorHeightFt).rounded())
                if newFloor != prevFloor {
                    currentFloor = max(Self.minFloor, min(Self.maxFloor, newFloor))
                    emitFloorBeep = true; beepFreqHz = 740.0 + 45.0 * Double(currentFloor)
                }
                motorHumGain = 0.14 + 0.12 * (speed / maxSpeed)
                motorHumFreqHz = 58.0 + 24.0 * (speed / maxSpeed)
            }
        }
    }

    public static func isNeCorner(xFt: Double, yFt: Double, lobbyWFt: Double, lobbyHFt: Double) -> Bool {
        lobbyWFt > 0.0 && lobbyHFt > 0.0 && xFt >= 0.65 * lobbyWFt && xFt <= lobbyWFt && yFt >= 0.0 && yFt <= 0.35 * lobbyHFt
    }

    public static func evaluateDishwasherPipes(_ cfg: PraManorPlumbingConfig) -> PraManorPlumbingReport {
        let units = max(0, min(8, cfg.activeDishwashers))
        guard cfg.redValveOn else {
            return PraManorPlumbingReport(valveRendersOn: false, deliveredTempC: cfg.ambientTempC, thermalLossC: 0.0,
                                          flowPerUnitGpm: 0.0, totalFlowGpm: 0.0, pressureSafe: true, thermalEfficient: false)
        }
        let rVal = max(0.5, cfg.insulationRValue)
        let lenFt = max(0.0, cfg.pipeLengthFt)
        let pressure = max(0.0, cfg.supplyPressurePsi)
        let delivered = cfg.ambientTempC + (cfg.supplyTempC - cfg.ambientTempC) * exp(-(0.028 / rVal) * lenFt)
        let loss = cfg.supplyTempC - delivered
        let baseGpm = 2.4 * sqrt(pressure / 50.0)
        let perUnit = units == 0 ? 0.0 : min(2.2, (baseGpm * 1.85) / (0.85 + Double(units)))
        return PraManorPlumbingReport(
            valveRendersOn: true, deliveredTempC: delivered, thermalLossC: loss,
            flowPerUnitGpm: perUnit, totalFlowGpm: perUnit * Double(units),
            pressureSafe: pressure >= 35.0 && pressure <= 80.0,
            thermalEfficient: loss <= 4.5 && delivered >= 52.0
        )
    }

    public static func zoneIsOutdoor(_ zone: PraManorZone) -> Bool {
        zone == .ruggedPlayField || zone == .simulatedGarden
    }

    public static func auditLevel0(
        startLevel: Int, skyRampFt: Double, elevX: Double, elevY: Double,
        lobbyW: Double, lobbyH: Double, valveOn: Bool
    ) -> PraManorIntegrity {
        let s0 = startLevel == startLevelId
        let ramp = abs(skyRampFt - skyRampWidthFt) <= 1e-6
        let ne = isNeCorner(xFt: elevX, yFt: elevY, lobbyWFt: lobbyW, lobbyHFt: lobbyH)
        return PraManorIntegrity(startingLevelIsZero: s0, skyRampExactWidth: ramp, elevatorInNeQuadrant: ne,
                                 dishwasherValveOn: valveOn, allProtectedCraftsValid: s0 && ramp && ne && valveOn)
    }
}
