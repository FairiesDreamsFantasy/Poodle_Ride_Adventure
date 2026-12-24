// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleJumpKind: Int {
    case standing = 0
    case standardForward = 1
    case running = 2
}

public enum PoodleSurfaceId: Int, CaseIterable {
    case foyerMarble = 0, porcelain, oakHardwood, pinePlank, slateStone, granite
    case brickCourtyard, grassMeadow, gardenMulch, packedDirt, looseGravel, sand
    case snowPack, iceSheet, mud, carpetLow, carpetPlush, rubberMat
    case steelElevator, tarcistSkyRamp, concrete, cobblestone, mossyStone
    case terracottaTile, corkFloor, bamboo, asphalt, pebbles, wetLeaves
    case shallowWater, woodenDock, velourCushion
}

public struct PoodleSurfaceMaterial {
    public let id: PoodleSurfaceId
    public let impedanceRayl1e6: Double
    public let restitution: Double
    public let frictionMu: Double
    public let modalDamping: Double
    public let indoor: Bool
    public let granular: Bool
    public let slick: Bool
}

public struct PoodleJumpLaunchSpec {
    public let kind: PoodleJumpKind
    public let vx0Mps: Double
    public let vy0Mps: Double
    public let apexHeightM: Double
    public let flightTimeS: Double
    public let horizontalRangeM: Double
}

public struct PoodleLandingPhysics {
    public let surface: PoodleSurfaceId
    public let touchdownVyMps: Double
    public let touchdownVxMps: Double
    public let forelimbEnergyJ: Double
    public let hindlimbEnergyJ: Double
    public let hindlimbDelayS: Double
    public let hertzianPeakN: Double
    public let brakingShearN: Double
    public let microSkidRisk: Bool
    public let granularScatterActive: Bool
}

public enum PoodleJumpSurfaceSolver {
    public static let gravityMps2 = 9.80665
    public static let forelimbShare = 0.62
    public static let hindlimbShare = 0.38
    public static let vRefMps = 8.60

    public static let registry: [PoodleSurfaceMaterial] = [
        .init(id: .foyerMarble, impedanceRayl1e6: 10.50, restitution: 0.42, frictionMu: 0.34, modalDamping: 0.08, indoor: true, granular: false, slick: true),
        .init(id: .porcelain, impedanceRayl1e6: 9.80, restitution: 0.40, frictionMu: 0.38, modalDamping: 0.09, indoor: true, granular: false, slick: true),
        .init(id: .oakHardwood, impedanceRayl1e6: 2.90, restitution: 0.32, frictionMu: 0.62, modalDamping: 0.22, indoor: true, granular: false, slick: false),
        .init(id: .pinePlank, impedanceRayl1e6: 2.20, restitution: 0.28, frictionMu: 0.64, modalDamping: 0.26, indoor: true, granular: false, slick: false),
        .init(id: .slateStone, impedanceRayl1e6: 11.20, restitution: 0.44, frictionMu: 0.56, modalDamping: 0.07, indoor: true, granular: false, slick: false),
        .init(id: .granite, impedanceRayl1e6: 13.80, restitution: 0.46, frictionMu: 0.58, modalDamping: 0.06, indoor: false, granular: false, slick: false),
        .init(id: .brickCourtyard, impedanceRayl1e6: 7.40, restitution: 0.35, frictionMu: 0.72, modalDamping: 0.14, indoor: false, granular: false, slick: false),
        .init(id: .grassMeadow, impedanceRayl1e6: 0.65, restitution: 0.12, frictionMu: 0.78, modalDamping: 0.64, indoor: false, granular: false, slick: false),
        .init(id: .gardenMulch, impedanceRayl1e6: 0.42, restitution: 0.06, frictionMu: 0.74, modalDamping: 0.78, indoor: false, granular: true, slick: false),
        .init(id: .packedDirt, impedanceRayl1e6: 1.85, restitution: 0.16, frictionMu: 0.75, modalDamping: 0.48, indoor: false, granular: true, slick: false),
        .init(id: .looseGravel, impedanceRayl1e6: 1.35, restitution: 0.10, frictionMu: 0.66, modalDamping: 0.68, indoor: false, granular: true, slick: false),
        .init(id: .sand, impedanceRayl1e6: 0.92, restitution: 0.05, frictionMu: 0.62, modalDamping: 0.82, indoor: false, granular: true, slick: false),
        .init(id: .snowPack, impedanceRayl1e6: 0.58, restitution: 0.07, frictionMu: 0.44, modalDamping: 0.76, indoor: false, granular: true, slick: false),
        .init(id: .iceSheet, impedanceRayl1e6: 3.10, restitution: 0.48, frictionMu: 0.09, modalDamping: 0.05, indoor: false, granular: false, slick: true),
        .init(id: .mud, impedanceRayl1e6: 0.75, restitution: 0.04, frictionMu: 0.38, modalDamping: 0.86, indoor: false, granular: true, slick: false),
        .init(id: .carpetLow, impedanceRayl1e6: 0.85, restitution: 0.14, frictionMu: 0.84, modalDamping: 0.58, indoor: true, granular: false, slick: false),
        .init(id: .carpetPlush, impedanceRayl1e6: 0.48, restitution: 0.09, frictionMu: 0.88, modalDamping: 0.74, indoor: true, granular: false, slick: false),
        .init(id: .rubberMat, impedanceRayl1e6: 1.45, restitution: 0.36, frictionMu: 0.92, modalDamping: 0.44, indoor: true, granular: false, slick: false),
        .init(id: .steelElevator, impedanceRayl1e6: 45.00, restitution: 0.52, frictionMu: 0.48, modalDamping: 0.04, indoor: true, granular: false, slick: false),
        .init(id: .tarcistSkyRamp, impedanceRayl1e6: 18.40, restitution: 0.39, frictionMu: 0.68, modalDamping: 0.11, indoor: true, granular: false, slick: false),
        .init(id: .concrete, impedanceRayl1e6: 8.10, restitution: 0.38, frictionMu: 0.76, modalDamping: 0.10, indoor: false, granular: false, slick: false),
        .init(id: .cobblestone, impedanceRayl1e6: 9.10, restitution: 0.36, frictionMu: 0.70, modalDamping: 0.12, indoor: false, granular: false, slick: false),
        .init(id: .mossyStone, impedanceRayl1e6: 4.60, restitution: 0.24, frictionMu: 0.46, modalDamping: 0.32, indoor: false, granular: false, slick: false),
        .init(id: .terracottaTile, impedanceRayl1e6: 6.90, restitution: 0.34, frictionMu: 0.54, modalDamping: 0.15, indoor: true, granular: false, slick: false),
        .init(id: .corkFloor, impedanceRayl1e6: 0.72, restitution: 0.22, frictionMu: 0.79, modalDamping: 0.54, indoor: true, granular: false, slick: false),
        .init(id: .bamboo, impedanceRayl1e6: 3.15, restitution: 0.33, frictionMu: 0.58, modalDamping: 0.20, indoor: true, granular: false, slick: false),
        .init(id: .asphalt, impedanceRayl1e6: 7.80, restitution: 0.37, frictionMu: 0.80, modalDamping: 0.12, indoor: false, granular: false, slick: false),
        .init(id: .pebbles, impedanceRayl1e6: 2.10, restitution: 0.15, frictionMu: 0.60, modalDamping: 0.56, indoor: false, granular: true, slick: false),
        .init(id: .wetLeaves, impedanceRayl1e6: 0.52, restitution: 0.08, frictionMu: 0.28, modalDamping: 0.68, indoor: false, granular: false, slick: true),
        .init(id: .shallowWater, impedanceRayl1e6: 1.48, restitution: 0.02, frictionMu: 0.24, modalDamping: 0.90, indoor: false, granular: false, slick: true),
        .init(id: .woodenDock, impedanceRayl1e6: 2.55, restitution: 0.30, frictionMu: 0.65, modalDamping: 0.25, indoor: false, granular: false, slick: false),
        .init(id: .velourCushion, impedanceRayl1e6: 0.36, restitution: 0.11, frictionMu: 0.85, modalDamping: 0.80, indoor: true, granular: false, slick: false)
    ]

    public static func computeLaunch(kind: PoodleJumpKind, isCraftedPoodle: Bool, gaitPeriodMs: Double) -> PoodleJumpLaunchSpec {
        guard isCraftedPoodle else {
            return PoodleJumpLaunchSpec(kind: kind, vx0Mps: 0.0, vy0Mps: 0.0, apexHeightM: 0.0, flightTimeS: 0.0, horizontalRangeM: 0.0)
        }
        let boost = (gaitPeriodMs > 100.0 && gaitPeriodMs <= 310.0) ? 1.08 : 1.0
        let vx0: Double
        let vy0: Double
        switch kind {
        case .standing: vx0 = 0.0; vy0 = 4.35 * boost
        case .standardForward: vx0 = 4.20 * boost; vy0 = 4.80 * boost
        case .running: vx0 = vRefMps * boost; vy0 = 5.60 * boost
        }
        let apex = (vy0 * vy0) / (2.0 * gravityMps2)
        let flight = (2.0 * vy0) / gravityMps2
        return PoodleJumpLaunchSpec(kind: kind, vx0Mps: vx0, vy0Mps: vy0, apexHeightM: apex, flightTimeS: flight, horizontalRangeM: vx0 * flight)
    }

    public static func computeLanding(launch: PoodleJumpLaunchSpec, surface: PoodleSurfaceId, massKg: Double, gaitPeriodMs: Double, pauseOrExitGuard: Bool) -> PoodleLandingPhysics {
        guard !pauseOrExitGuard && launch.vy0Mps > 0.0 else {
            return PoodleLandingPhysics(surface: surface, touchdownVyMps: 0, touchdownVxMps: 0, forelimbEnergyJ: 0, hindlimbEnergyJ: 0, hindlimbDelayS: 0, hertzianPeakN: 0, brakingShearN: 0, microSkidRisk: false, granularScatterActive: false)
        }
        let mat = registry[surface.rawValue]
        let m = massKg > 2.0 ? massKg : 14.5
        let tg = gaitPeriodMs > 100.0 ? gaitPeriodMs * 0.001 : 0.400
        let ke = 0.5 * m * launch.vy0Mps * launch.vy0Mps
        let stiffness = (0.4 + 0.12 * mat.impedanceRayl1e6) * (1.0 - 0.55 * mat.modalDamping)
        let peak = m * gravityMps2 + sqrt(max(0.0, ke * 650.0 * stiffness))
        let shear = mat.frictionMu * peak * min(1.0, launch.vx0Mps / vRefMps)
        return PoodleLandingPhysics(
            surface: surface,
            touchdownVyMps: launch.vy0Mps,
            touchdownVxMps: launch.vx0Mps,
            forelimbEnergyJ: forelimbShare * ke,
            hindlimbEnergyJ: hindlimbShare * ke,
            hindlimbDelayS: tg * (0.115 + 0.085 * (launch.vx0Mps / vRefMps)),
            hertzianPeakN: peak,
            brakingShearN: shear,
            microSkidRisk: mat.slick && launch.vx0Mps > 2.5,
            granularScatterActive: mat.granular
        )
    }
}
