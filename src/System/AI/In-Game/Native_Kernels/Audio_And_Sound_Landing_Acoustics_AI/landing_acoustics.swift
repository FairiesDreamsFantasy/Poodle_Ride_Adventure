// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio & Sound Landing Acoustics AI (Swift)

import Foundation

public enum SurfaceId: Int, CaseIterable {
    case hardwoodOak = 0, hardwoodCedar, marblePolished, travertineStone
    case ceramicTile, porcelainGlazed, plushCarpet, wovenRug
    case concreteSmooth, concreteBrushed, slateDry, slateWet
    case steelDeck, elevatorSteel, glassSkyRamp, linoleumKitchen
    case shortGrass, tallMeadowGrass, packedDirt, looseSoil
    case fineGravel, coarseGravel, drySand, wetSand
    case cobblestone, brickPaver, woodPorchHollow, woodBridgePlank
    case autumnLeaves, powderSnow, iceSheet, gardenMulch
}

public struct SurfaceSpec {
    public let id: SurfaceId
    public let impedanceMRayl: Double
    public let restitution: Double
    public let frictionMu: Double
    public let granularFactor: Double
    public let hollowQ: Double
    public let modalFreqHz: Double
    public let isOutdoor: Bool
}

public struct LandingInput {
    public let surface: SurfaceId
    public let verticalSpeedFps: Double
    public let horizontalSpeedFps: Double
    public let poodleMassLb: Double
    public let riderMassLb: Double
    public let isRunningJump: Bool
    public let isBabylonianCharacter: Bool
    public let gameplayPausedOrExiting: Bool
}

public struct LandingProfile {
    public let allowed: Bool
    public let cancelled: Bool
    public let forelimbGain: Double
    public let hindlimbGain: Double
    public let hindlimbDelayMs: Double
    public let brakingShearGain: Double
    public let granularScatterGain: Double
    public let granularBurstCount: Int
    public let microSkidGain: Double
    public let microSkidMs: Double
    public let modalCenterHz: Double
    public let modalQ: Double
    public let lowpassCutoffHz: Double
}

public enum LandingAcousticsEngine {
    public static let foreLoadShare: Double = 0.62
    public static let hindLoadShare: Double = 0.38

    public static let surfaces: [SurfaceSpec] = [
        SurfaceSpec(id: .hardwoodOak,      impedanceMRayl:  2.90, restitution: 0.34, frictionMu: 0.56, granularFactor: 0.00, hollowQ: 3.8, modalFreqHz: 210.0, isOutdoor: false),
        SurfaceSpec(id: .hardwoodCedar,    impedanceMRayl:  2.15, restitution: 0.31, frictionMu: 0.58, granularFactor: 0.00, hollowQ: 4.4, modalFreqHz: 185.0, isOutdoor: false),
        SurfaceSpec(id: .marblePolished,   impedanceMRayl: 15.20, restitution: 0.58, frictionMu: 0.22, granularFactor: 0.00, hollowQ: 1.4, modalFreqHz: 680.0, isOutdoor: false),
        SurfaceSpec(id: .travertineStone,  impedanceMRayl: 11.80, restitution: 0.50, frictionMu: 0.44, granularFactor: 0.04, hollowQ: 1.6, modalFreqHz: 540.0, isOutdoor: false),
        SurfaceSpec(id: .ceramicTile,      impedanceMRayl: 12.40, restitution: 0.52, frictionMu: 0.38, granularFactor: 0.00, hollowQ: 1.8, modalFreqHz: 610.0, isOutdoor: false),
        SurfaceSpec(id: .porcelainGlazed,  impedanceMRayl: 13.60, restitution: 0.55, frictionMu: 0.26, granularFactor: 0.00, hollowQ: 1.7, modalFreqHz: 660.0, isOutdoor: false),
        SurfaceSpec(id: .plushCarpet,      impedanceMRayl:  0.28, restitution: 0.08, frictionMu: 0.88, granularFactor: 0.05, hollowQ: 0.8, modalFreqHz:  95.0, isOutdoor: false),
        SurfaceSpec(id: .wovenRug,         impedanceMRayl:  0.42, restitution: 0.12, frictionMu: 0.82, granularFactor: 0.06, hollowQ: 1.0, modalFreqHz: 115.0, isOutdoor: false),
        SurfaceSpec(id: .concreteSmooth,   impedanceMRayl:  9.60, restitution: 0.48, frictionMu: 0.52, granularFactor: 0.02, hollowQ: 1.2, modalFreqHz: 460.0, isOutdoor: false),
        SurfaceSpec(id: .concreteBrushed,  impedanceMRayl:  9.20, restitution: 0.44, frictionMu: 0.72, granularFactor: 0.08, hollowQ: 1.2, modalFreqHz: 430.0, isOutdoor: true),
        SurfaceSpec(id: .slateDry,         impedanceMRayl: 11.10, restitution: 0.49, frictionMu: 0.48, granularFactor: 0.02, hollowQ: 1.5, modalFreqHz: 520.0, isOutdoor: true),
        SurfaceSpec(id: .slateWet,         impedanceMRayl: 11.40, restitution: 0.46, frictionMu: 0.19, granularFactor: 0.12, hollowQ: 1.5, modalFreqHz: 560.0, isOutdoor: true),
        SurfaceSpec(id: .steelDeck,        impedanceMRayl: 45.60, restitution: 0.62, frictionMu: 0.34, granularFactor: 0.00, hollowQ: 6.2, modalFreqHz: 740.0, isOutdoor: false),
        SurfaceSpec(id: .elevatorSteel,    impedanceMRayl: 44.80, restitution: 0.60, frictionMu: 0.32, granularFactor: 0.00, hollowQ: 5.8, modalFreqHz: 710.0, isOutdoor: false),
        SurfaceSpec(id: .glassSkyRamp,     impedanceMRayl: 14.50, restitution: 0.64, frictionMu: 0.24, granularFactor: 0.00, hollowQ: 4.9, modalFreqHz: 820.0, isOutdoor: false),
        SurfaceSpec(id: .linoleumKitchen,  impedanceMRayl:  1.85, restitution: 0.26, frictionMu: 0.42, granularFactor: 0.00, hollowQ: 1.6, modalFreqHz: 240.0, isOutdoor: false),
        SurfaceSpec(id: .shortGrass,       impedanceMRayl:  0.55, restitution: 0.14, frictionMu: 0.76, granularFactor: 0.18, hollowQ: 0.9, modalFreqHz: 125.0, isOutdoor: true),
        SurfaceSpec(id: .tallMeadowGrass,  impedanceMRayl:  0.40, restitution: 0.10, frictionMu: 0.80, granularFactor: 0.34, hollowQ: 0.8, modalFreqHz: 110.0, isOutdoor: true),
        SurfaceSpec(id: .packedDirt,       impedanceMRayl:  1.45, restitution: 0.20, frictionMu: 0.68, granularFactor: 0.26, hollowQ: 1.1, modalFreqHz: 175.0, isOutdoor: true),
        SurfaceSpec(id: .looseSoil,        impedanceMRayl:  0.72, restitution: 0.11, frictionMu: 0.64, granularFactor: 0.58, hollowQ: 0.9, modalFreqHz: 140.0, isOutdoor: true),
        SurfaceSpec(id: .fineGravel,       impedanceMRayl:  1.90, restitution: 0.18, frictionMu: 0.54, granularFactor: 0.84, hollowQ: 1.1, modalFreqHz: 390.0, isOutdoor: true),
        SurfaceSpec(id: .coarseGravel,     impedanceMRayl:  2.60, restitution: 0.22, frictionMu: 0.50, granularFactor: 0.96, hollowQ: 1.2, modalFreqHz: 440.0, isOutdoor: true),
        SurfaceSpec(id: .drySand,          impedanceMRayl:  0.62, restitution: 0.07, frictionMu: 0.58, granularFactor: 0.88, hollowQ: 0.7, modalFreqHz: 160.0, isOutdoor: true),
        SurfaceSpec(id: .wetSand,          impedanceMRayl:  1.65, restitution: 0.15, frictionMu: 0.62, granularFactor: 0.42, hollowQ: 0.9, modalFreqHz: 205.0, isOutdoor: true),
        SurfaceSpec(id: .cobblestone,      impedanceMRayl: 10.40, restitution: 0.46, frictionMu: 0.60, granularFactor: 0.10, hollowQ: 1.4, modalFreqHz: 495.0, isOutdoor: true),
        SurfaceSpec(id: .brickPaver,       impedanceMRayl:  7.80, restitution: 0.41, frictionMu: 0.66, granularFactor: 0.08, hollowQ: 1.4, modalFreqHz: 420.0, isOutdoor: true),
        SurfaceSpec(id: .woodPorchHollow,  impedanceMRayl:  2.30, restitution: 0.33, frictionMu: 0.60, granularFactor: 0.04, hollowQ: 6.4, modalFreqHz: 155.0, isOutdoor: true),
        SurfaceSpec(id: .woodBridgePlank,  impedanceMRayl:  2.55, restitution: 0.35, frictionMu: 0.62, granularFactor: 0.05, hollowQ: 5.9, modalFreqHz: 170.0, isOutdoor: true),
        SurfaceSpec(id: .autumnLeaves,     impedanceMRayl:  0.34, restitution: 0.09, frictionMu: 0.46, granularFactor: 0.92, hollowQ: 0.8, modalFreqHz: 290.0, isOutdoor: true),
        SurfaceSpec(id: .powderSnow,       impedanceMRayl:  0.22, restitution: 0.05, frictionMu: 0.36, granularFactor: 0.78, hollowQ: 0.6, modalFreqHz: 130.0, isOutdoor: true),
        SurfaceSpec(id: .iceSheet,         impedanceMRayl:  3.50, restitution: 0.54, frictionMu: 0.09, granularFactor: 0.06, hollowQ: 2.6, modalFreqHz: 790.0, isOutdoor: true),
        SurfaceSpec(id: .gardenMulch,      impedanceMRayl:  0.48, restitution: 0.10, frictionMu: 0.70, granularFactor: 0.74, hollowQ: 0.9, modalFreqHz: 165.0, isOutdoor: true),
    ]

    private static func clamp(_ v: Double, _ lo: Double, _ hi: Double) -> Double {
        min(hi, max(lo, v))
    }

    public static func reflectionCoeff(zPaw: Double, zSurface: Double) -> Double {
        let zp = zPaw > 0.05 ? zPaw : 1.55
        let zs = zSurface > 0.05 ? zSurface : 0.05
        return abs((zs - zp) / (zs + zp))
    }

    public static func synthesize(_ input: LandingInput) -> LandingProfile {
        if input.isBabylonianCharacter {
            return LandingProfile(allowed: false, cancelled: false, forelimbGain: 0, hindlimbGain: 0, hindlimbDelayMs: 0, brakingShearGain: 0, granularScatterGain: 0, granularBurstCount: 0, microSkidGain: 0, microSkidMs: 0, modalCenterHz: 0, modalQ: 1.0, lowpassCutoffHz: 1000.0)
        }
        if input.gameplayPausedOrExiting {
            return LandingProfile(allowed: false, cancelled: true, forelimbGain: 0, hindlimbGain: 0, hindlimbDelayMs: 0, brakingShearGain: 0, granularScatterGain: 0, granularBurstCount: 0, microSkidGain: 0, microSkidMs: 0, modalCenterHz: 0, modalQ: 1.0, lowpassCutoffHz: 1000.0)
        }
        let spec = surfaces[input.surface.rawValue]
        let vVert = abs(input.verticalSpeedFps)
        let vHoriz = abs(input.horizontalSpeedFps)
        let mass = clamp(input.poodleMassLb + input.riderMassLb, 25.0, 320.0)
        let impact = clamp((vVert / 18.0) * sqrt(mass / 120.0), 0.12, 1.35)
        let stiff = 0.65 + 0.55 * reflectionCoeff(zPaw: 1.55, zSurface: spec.impedanceMRayl)

        let fore = clamp(impact * foreLoadShare * stiff * 1.30, 0.08, 1.00)
        let hind = clamp(impact * hindLoadShare * stiff * 1.30, 0.05, 0.85)
        let delay = clamp((input.isRunningJump ? 44.0 : 72.0) - clamp(vHoriz * 1.15, 0.0, 28.0), 32.0, 95.0)
        let horizNorm = clamp(vHoriz / 24.0, 0.0, 1.25)
        let shear = clamp(spec.frictionMu * horizNorm * impact * 0.72, 0.0, 0.90)

        let scatter = spec.granularFactor * (0.55 * impact + 0.45 * horizNorm)
        let bursts = scatter > 0.08 ? Int(clamp(round(2.0 + scatter * 9.0), 2.0, 12.0)) : 0

        var skidGain = 0.0
        var skidMs = 0.0
        if spec.frictionMu < 0.30 && vHoriz > 4.0 {
            let slip = (0.30 - spec.frictionMu) / 0.30
            skidGain = clamp(slip * horizNorm * 0.85, 0.05, 0.80)
            skidMs = clamp(55.0 + slip * vHoriz * 8.5, 55.0, 240.0)
        }

        let modalHz = spec.modalFreqHz * (0.94 + 0.12 * clamp(impact, 0.0, 1.0))
        let lpf = clamp(900.0 + spec.impedanceMRayl * 240.0 + spec.granularFactor * 2800.0, 950.0, 11500.0)
        return LandingProfile(allowed: true, cancelled: false, forelimbGain: fore, hindlimbGain: hind, hindlimbDelayMs: delay, brakingShearGain: shear, granularScatterGain: clamp(scatter, 0.0, 0.95), granularBurstCount: bursts, microSkidGain: skidGain, microSkidMs: skidMs, modalCenterHz: modalHz, modalQ: spec.hollowQ, lowpassCutoffHz: lpf)
    }
}
