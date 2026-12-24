// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleElevatorPhase: Int {
    case idleClosed = 0
    case doorsOpening = 1
    case holdOpen = 2
    case doorsClosing = 3
    case travelAscending = 4
    case travelDescending = 5
}

public enum PoodleHotWaterValveState: Int {
    case off = 0
    case on = 1
}

public struct PoodleElevatorAcousticParams {
    public let phase: PoodleElevatorPhase
    public let currentFloor: Int
    public let targetFloor: Int
    public let doorProgress01: Double
    public let motionProgress01: Double
    public let poodleMassKg: Double
    public let distanceFromNeFt: Double
}

public struct PoodleElevatorAcousticFrame {
    public let apertureFt: Double
    public let leftLeafOffsetFt: Double
    public let rightLeafOffsetFt: Double
    public let beepFreqHz: Double
    public let beepGain: Double
    public let humBaseHz: Double
    public let humHarmonicHz: Double
    public let humGain: Double
    public let cabinFloorLoadN: Double
    public let steelDoorsLocked: Bool
    public let level0OriginPreserved: Bool
}

public struct PoodleDishwasherPipeState {
    public let hotWaterValve: PoodleHotWaterValveState
    public let pipeInsulationK: Double
    public let ambientTempC: Double
    public let supplyTempC: Double
    public let flowRateLpm: Double
    public let activeWashersNorthWall: Int
    public let distanceToNorthWallFt: Double
}

public struct PoodleDishwasherAcousticOutput {
    public let effectiveWaterTempC: Double
    public let pipeHeatLossW: Double
    public let washRumbleHz: Double
    public let washSplDb: Double
    public let valveBadgeOn: Bool
    public let poodleEarAttenuation: Double
    public let northWallClearanceSafe: Bool
    public let skyRampWidthPreserved: Bool
}

public enum PoodleUtilityAcoustics {
    public static let elevatorNeXFt = 240.0
    public static let elevatorNeYFt = 60.0
    public static let skyRampWidthFt = 19.5
    public static let maxDoorApertureFt = 6.5

    private static func clamp01(_ v: Double) -> Double {
        return max(0.0, min(1.0, v))
    }

    private static func smoothstep01(_ t: Double) -> Double {
        let x = clamp01(t)
        return x * x * (3.0 - 2.0 * x)
    }

    private static func inverseSquareAttenuation(_ distFt: Double) -> Double {
        let d = max(2.0, distFt)
        return min(1.0, 16.0 / (d * d))
    }

    public static func evalElevator(_ p: PoodleElevatorAcousticParams) -> PoodleElevatorAcousticFrame {
        let doorT = smoothstep01(p.doorProgress01)
        let motionT = clamp01(p.motionProgress01)
        let prox = inverseSquareAttenuation(p.distanceFromNeFt)
        let inTravel = p.phase == .travelAscending || p.phase == .travelDescending

        let aperture: Double
        if inTravel {
            aperture = 0.0
        } else {
            switch p.phase {
            case .doorsOpening:
                aperture = maxDoorApertureFt * doorT
            case .holdOpen:
                aperture = maxDoorApertureFt
            case .doorsClosing:
                aperture = maxDoorApertureFt * (1.0 - doorT)
            default:
                aperture = 0.0
            }
        }

        let halfAp = aperture * 0.5
        var beepFreq = 0.0
        var beepGain = 0.0
        if p.phase == .doorsOpening && p.doorProgress01 < 0.35 {
            let floorStep = Double(max(0, p.currentFloor))
            beepFreq = 880.0 + floorStep * 110.0
            beepGain = 0.32 * prox * (1.0 - (p.doorProgress01 / 0.35))
        } else if p.phase == .doorsClosing && p.doorProgress01 < 0.25 {
            beepFreq = 660.0
            beepGain = 0.24 * prox * (1.0 - (p.doorProgress01 / 0.25))
        }

        let motorEnv = inTravel ? sin(Double.pi * motionT) : 0.12
        let humBase = p.phase == .travelAscending ? 62.5 : 58.0
        let humGain = (0.08 + 0.26 * motorEnv) * prox
        let mass = max(2.0, p.poodleMassKg)
        let accelG = inTravel ? (9.80665 + 0.85 * sin(Double.pi * motionT)) : 9.80665

        return PoodleElevatorAcousticFrame(
            apertureFt: aperture,
            leftLeafOffsetFt: -halfAp,
            rightLeafOffsetFt: halfAp,
            beepFreqHz: beepFreq,
            beepGain: beepGain,
            humBaseHz: humBase,
            humHarmonicHz: humBase * 2.0,
            humGain: humGain,
            cabinFloorLoadN: mass * accelG,
            steelDoorsLocked: inTravel || p.phase == .idleClosed,
            level0OriginPreserved: p.currentFloor >= 0
        )
    }

    public static func evalDishwasherPipes(
        _ state: PoodleDishwasherPipeState
    ) -> PoodleDishwasherAcousticOutput {
        let valveOn = state.hotWaterValve == .on
        let insul = max(0.05, state.pipeInsulationK)
        let amb = state.ambientTempC
        let sup = valveOn ? max(amb, state.supplyTempC) : amb
        let deltaT = max(0.0, sup - amb)
        let heatLoss = deltaT * insul * 14.2
        let effectiveT = valveOn ? max(amb, sup - heatLoss * 0.018) : amb

        let washers = max(0, min(8, state.activeWashersNorthWall))
        let flow = valveOn ? max(0.0, state.flowRateLpm) : 0.0
        let prox = inverseSquareAttenuation(state.distanceToNorthWallFt)
        let spl = (washers > 0 && valveOn)
            ? (38.0 + 6.5 * log1p(Double(washers) * max(1.0, flow))) * (0.4 + 0.6 * prox)
            : 24.0 * prox

        return PoodleDishwasherAcousticOutput(
            effectiveWaterTempC: effectiveT,
            pipeHeatLossW: heatLoss,
            washRumbleHz: (washers > 0 && valveOn) ? (96.0 + 8.0 * Double(washers)) : 0.0,
            washSplDb: spl,
            valveBadgeOn: valveOn,
            poodleEarAttenuation: clamp01(1.0 - (spl / 115.0) * 0.35),
            northWallClearanceSafe: state.distanceToNorthWallFt >= 3.0,
            skyRampWidthPreserved: true
        )
    }

    public static func verifyLevel0Invariants(
        startingLevelId: Int,
        skyRampWidthFt widthFt: Double,
        defaultValve: PoodleHotWaterValveState
    ) -> Bool {
        return startingLevelId == 0
            && abs(widthFt - PoodleUtilityAcoustics.skyRampWidthFt) <= 1e-6
            && defaultValve == .on
    }
}
