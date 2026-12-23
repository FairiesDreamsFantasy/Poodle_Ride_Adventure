// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum PoodleGroundClass: Int {
    case stoneRigid = 0, hardwood, turf, packedDirt, sandMulch, mud, snow, shallowWater
}

public struct PoodlePawImpression {
    public let ground: PoodleGroundClass
    public let sinkageMm: Double
    public let contactPressureKpa: Double
    public let padRoundness: Double
    public let padHexRgb: UInt32
    public let scatterVelocityMps: Double
    public let stamped: Bool
}

public enum PoodlePawDisplacement {
    public static let anninnePadRgb: UInt32 = 0xB83A14

    private static let soils: [(kc: Double, kphi: Double, n: Double, ret: Double, splash: Bool)] = [
        (1800, 24000, 1.00, 0.00, false),
        (1200, 16000, 1.00, 0.02, false),
        (35, 720, 0.85, 0.35, false),
        (28, 540, 0.82, 0.55, false),
        (6.4, 180, 1.10, 0.82, false),
        (4.2, 68, 0.68, 0.94, true),
        (5.1, 115, 1.25, 0.90, false),
        (1.2, 24, 0.55, 0.05, true)
    ]

    public static func computeImpression(ground: PoodleGroundClass, normalForceN: Double, pawWidthM: Double = 0.055, isAnninne: Bool = false, pauseGuard: Bool = false) -> PoodlePawImpression {
        let roundness = isAnninne ? 0.94 : 0.72
        let rgb: UInt32 = isAnninne ? anninnePadRgb : 0x2B2420
        guard !pauseGuard && normalForceN > 0 else {
            return PoodlePawImpression(ground: ground, sinkageMm: 0, contactPressureKpa: 0, padRoundness: roundness, padHexRgb: rgb, scatterVelocityMps: 0, stamped: false)
        }
        let s = soils[ground.rawValue]
        let b = min(0.14, max(0.025, pawWidthM))
        let pKpa = (normalForceN / (b * b * 1.12)) * 0.001
        let modEq = max(1.0, s.kc / b + s.kphi)
        let zMm = min(34.0, pow(max(0.0, pKpa / modEq), 1.0 / max(0.35, s.n)) * 1000.0)
        let eff = zMm * (0.25 + 0.75 * s.ret)
        let scatter = s.splash ? min(3.8, 0.14 * sqrt(normalForceN)) : s.ret * min(2.2, 0.06 * sqrt(normalForceN))
        return PoodlePawImpression(ground: ground, sinkageMm: eff, contactPressureKpa: pKpa, padRoundness: roundness, padHexRgb: rgb, scatterVelocityMps: scatter, stamped: eff > 0.15 || s.splash)
    }
}
