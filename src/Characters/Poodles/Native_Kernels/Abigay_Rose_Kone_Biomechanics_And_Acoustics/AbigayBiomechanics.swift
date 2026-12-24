// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public enum AbigayGaitMode: Int {
    case idle = 0
    case nyhabinghiVerySlow = 1
    case nyhabinghiSlow = 2
    case gallop123 = 3
    case jumpArc = 4
}

public struct AbigayKinematicsSnapshot {
    public let phaseNorm: Double
    public let poodleYOffset: Double
    public let riderLeanYOffset: Double
    public let headYOffset: Double
    public let noseMirrorRadiance: Double
    public let beat123: Int
}

public final class AbigayBiomechanicsSolver {
    public static let barkMainGain: Double = 0.5125
    public static let pettingGain: Double = 1.040
    public static let gallopPeriodMs: Double = 400.0
    public static let echoPrimaryMs: Double = 150.0
    public static let echoSecondaryMs: Double = 300.0
    public static let dryNoseRoughness: Double = 0.140

    private var phaseNorm: Double = 0.0

    public init() {}

    public static func dryNoseMirrorBRDF(cosHalfAngle: Double) -> Double {
        let ndh = min(max(cosHalfAngle, 0.0), 1.0)
        let alpha = dryNoseRoughness * dryNoseRoughness
        let a2 = alpha * alpha
        let denom = (ndh * ndh) * (a2 - 1.0) + 1.0
        let ndf = a2 / (Double.pi * denom * denom)
        let fresnel = 0.042 + 0.958 * pow(1.0 - ndh, 5.0)
        return (ndf * fresnel) / (1.0 + ndf * 0.08)
    }

    public static func nyhabinghiPulse(phaseNorm: Double, verySlow: Bool) -> Double {
        let p = phaseNorm - floor(phaseNorm)
        let sigma = verySlow ? 0.085 : 0.065
        let twoVar = 2.0 * sigma * sigma
        let e1 = exp(-(p * p) / twoVar)
        let e2 = 0.72 * exp(-pow(p - 0.3125, 2.0) / twoVar)
        let e3 = 0.90 * exp(-pow(p - 0.6250, 2.0) / twoVar)
        return min(max(e1 + e2 + e3, 0.0), 1.0)
    }

    public func step(
        mode: AbigayGaitMode,
        dtMs: Double,
        riderLeanYOffset: Double,
        cosHalfAngle: Double
    ) -> AbigayKinematicsSnapshot {
        let period: Double
        switch mode {
        case .gallop123, .jumpArc: period = Self.gallopPeriodMs
        case .nyhabinghiSlow: period = 820.0
        case .nyhabinghiVerySlow: period = 1180.0
        case .idle: period = 1600.0
        }

        phaseNorm = (phaseNorm + max(0.0, dtMs) / period).truncatingRemainder(dividingBy: 1.0)
        let beat = phaseNorm >= (2.0 / 3.0) ? 3 : (phaseNorm >= (1.0 / 3.0) ? 2 : 1)

        let poodleY: Double
        switch mode {
        case .gallop123:
            poodleY = 3.25 * (0.68 * sin(2.0 * Double.pi * phaseNorm) + 0.32 * sin(6.0 * Double.pi * phaseNorm - 0.25))
        case .nyhabinghiSlow:
            poodleY = 1.75 * Self.nyhabinghiPulse(phaseNorm: phaseNorm, verySlow: false)
        case .nyhabinghiVerySlow:
            poodleY = 1.15 * Self.nyhabinghiPulse(phaseNorm: phaseNorm, verySlow: true)
        case .jumpArc:
            poodleY = 5.0 * sin(Double.pi * phaseNorm)
        case .idle:
            poodleY = 0.45 * sin(2.0 * Double.pi * phaseNorm)
        }

        let headY = poodleY
        return AbigayKinematicsSnapshot(
            phaseNorm: phaseNorm,
            poodleYOffset: poodleY,
            riderLeanYOffset: riderLeanYOffset,
            headYOffset: headY,
            noseMirrorRadiance: Self.dryNoseMirrorBRDF(cosHalfAngle: cosHalfAngle),
            beat123: beat
        )
    }
}
