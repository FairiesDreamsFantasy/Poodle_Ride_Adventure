// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleId: UInt8 {
    case abigay = 0, anninneAmelia = 1, dymond = 2, abigail = 3
    case classicWhiteA = 4, classicWhiteAA = 5, olgaOlivia = 6, priscilla = 7
}

public enum PoodleLineage: UInt8 { case crafted = 0, classic = 1, babylonian = 2 }
public enum NoseStandard: UInt8 { case warmDryStdA = 0, coldWetStdC = 1 }

public enum GaitAction: UInt8 {
    case idle = 0, nyhabinghiVerySlow = 1, nyhabinghiSlow = 2, trot = 3
    case gallop123 = 4, standingJump = 5, runningJump = 6, babylonianJerky = 7
}

public struct PoodleSpec {
    public var id: PoodleId
    public var lineage: PoodleLineage
    public var nose: NoseStandard
    public var barkBaseGain: Double
    public var pettingGain: Double
    public var gallopPeriodMs: Double
    public var echoEarlyMs: Double
    public var echoLateMs: Double
    public var tailAngleDeg: Double
    public var usesCraftedGallop: Bool
    public var usesCraftedJump: Bool
    public var defaultsToBowBark: Bool
}

public struct BehaviorInput {
    public var poodleId: PoodleId
    public var speedFps: Double
    public var stamina: Double = 1.0
    public var jumpRequested: Bool = false
    public var collarGrasped: Bool = false
    public var beingPetted: Bool = false
    public var baseYPx: Double = 0.0
    public var poodleYOffset: Double = 0.0
    public var riderYOffset: Double = 0.0
    public var tickIndex: UInt32 = 0
}

public struct BehaviorDecision {
    public var gait: GaitAction
    public var activePeriodMs: Double
    public var headYPx: Double
    public var torsoYPx: Double
    public var tailAngleDeg: Double
    public var pettingAudioGain: Double
    public var chaoticJitterPx: Double
    public var allowCraftedJumpSynth: Bool
    public var allowElegantGallopSynth: Bool
}

public enum AnimalPoodleBehaviorKernel {
    public static func isBabylonian(_ id: PoodleId) -> Bool {
        id == .olgaOlivia || id == .priscilla
    }

    public static func lookupSpec(_ id: PoodleId) -> PoodleSpec {
        switch id {
        case .abigay:
            return PoodleSpec(id: id, lineage: .crafted, nose: .warmDryStdA, barkBaseGain: 0.5125, pettingGain: 1.040, gallopPeriodMs: 400.0, echoEarlyMs: 150.0, echoLateMs: 300.0, tailAngleDeg: 35.0, usesCraftedGallop: true, usesCraftedJump: true, defaultsToBowBark: true)
        case .anninneAmelia:
            return PoodleSpec(id: id, lineage: .crafted, nose: .warmDryStdA, barkBaseGain: 0.5000, pettingGain: 1.040, gallopPeriodMs: 400.0, echoEarlyMs: 120.0, echoLateMs: 250.0, tailAngleDeg: 45.0, usesCraftedGallop: true, usesCraftedJump: true, defaultsToBowBark: true)
        case .dymond:
            return PoodleSpec(id: id, lineage: .crafted, nose: .warmDryStdA, barkBaseGain: 0.5000, pettingGain: 1.040, gallopPeriodMs: 400.0, echoEarlyMs: 150.0, echoLateMs: 300.0, tailAngleDeg: 38.0, usesCraftedGallop: true, usesCraftedJump: true, defaultsToBowBark: true)
        case .abigail:
            return PoodleSpec(id: id, lineage: .crafted, nose: .warmDryStdA, barkBaseGain: 0.5000, pettingGain: 1.050, gallopPeriodMs: 300.0, echoEarlyMs: 150.0, echoLateMs: 300.0, tailAngleDeg: 36.0, usesCraftedGallop: true, usesCraftedJump: true, defaultsToBowBark: true)
        case .classicWhiteA:
            return PoodleSpec(id: id, lineage: .classic, nose: .warmDryStdA, barkBaseGain: 0.5000, pettingGain: 1.000, gallopPeriodMs: 400.0, echoEarlyMs: 150.0, echoLateMs: 300.0, tailAngleDeg: 30.0, usesCraftedGallop: true, usesCraftedJump: true, defaultsToBowBark: false)
        case .classicWhiteAA:
            return PoodleSpec(id: id, lineage: .classic, nose: .warmDryStdA, barkBaseGain: 0.5000, pettingGain: 1.000, gallopPeriodMs: 300.0, echoEarlyMs: 150.0, echoLateMs: 300.0, tailAngleDeg: 30.0, usesCraftedGallop: true, usesCraftedJump: true, defaultsToBowBark: false)
        case .olgaOlivia, .priscilla:
            return PoodleSpec(id: id, lineage: .babylonian, nose: .coldWetStdC, barkBaseGain: 0.3500, pettingGain: 0.800, gallopPeriodMs: 0.0, echoEarlyMs: 0.0, echoLateMs: 0.0, tailAngleDeg: 12.0, usesCraftedGallop: false, usesCraftedJump: false, defaultsToBowBark: false)
        }
    }

    public static func headYStable(baseYPx: Double, poodleYOffset: Double, riderYOffset: Double) -> Double {
        _ = riderYOffset
        return (baseYPx.isFinite ? baseYPx : 0.0) + (poodleYOffset.isFinite ? poodleYOffset : 0.0)
    }

    private static func babylonianJitter(_ tick: UInt32) -> Double {
        var x = tick &* 2654435761 ^ 0x9E3779B9
        x ^= x >> 16
        return Double(Int32(x & 15) - 7) * 0.85
    }

    public static func decideBehavior(_ input: BehaviorInput) -> BehaviorDecision {
        let spec = lookupSpec(input.poodleId)
        let speed = (input.speedFps.isFinite && input.speedFps > 0.0) ? input.speedFps : 0.0
        let baseY = input.baseYPx.isFinite ? input.baseYPx : 0.0
        let poodleY = input.poodleYOffset.isFinite ? input.poodleYOffset : 0.0
        let riderY = input.riderYOffset.isFinite ? input.riderYOffset : 0.0
        let petGain = input.beingPetted ? spec.pettingGain : 0.0

        if spec.lineage == .babylonian {
            let jitter = speed > 0.1 ? babylonianJitter(input.tickIndex) : 0.0
            return BehaviorDecision(
                gait: speed > 0.1 ? .babylonianJerky : .idle,
                activePeriodMs: 0.0, headYPx: baseY + poodleY + jitter,
                torsoYPx: baseY + poodleY + riderY * 0.5, tailAngleDeg: spec.tailAngleDeg,
                pettingAudioGain: petGain, chaoticJitterPx: jitter,
                allowCraftedJumpSynth: false, allowElegantGallopSynth: false
            )
        }

        let headY = headYStable(baseYPx: baseY, poodleYOffset: poodleY, riderYOffset: riderY)
        let torsoY = baseY + poodleY + (input.collarGrasped ? riderY * 0.35 : riderY * 0.20)

        if input.jumpRequested && spec.usesCraftedJump {
            return BehaviorDecision(
                gait: speed >= 8.0 ? .runningJump : .standingJump,
                activePeriodMs: spec.gallopPeriodMs, headYPx: headY, torsoYPx: torsoY,
                tailAngleDeg: spec.tailAngleDeg, pettingAudioGain: petGain, chaoticJitterPx: 0.0,
                allowCraftedJumpSynth: true, allowElegantGallopSynth: spec.usesCraftedGallop
            )
        }

        let (gait, period): (GaitAction, Double)
        if speed < 0.25 { (gait, period) = (.idle, 0.0) }
        else if speed < 2.2 { (gait, period) = (.nyhabinghiVerySlow, 920.0) }
        else if speed < 4.8 { (gait, period) = (.nyhabinghiSlow, 680.0) }
        else if speed < 9.5 || input.stamina < 0.12 { (gait, period) = (.trot, 480.0) }
        else { (gait, period) = (.gallop123, spec.gallopPeriodMs) }

        return BehaviorDecision(
            gait: gait, activePeriodMs: period, headYPx: headY, torsoYPx: torsoY,
            tailAngleDeg: spec.tailAngleDeg, pettingAudioGain: petGain, chaoticJitterPx: 0.0,
            allowCraftedJumpSynth: spec.usesCraftedJump, allowElegantGallopSynth: spec.usesCraftedGallop
        )
    }
}
