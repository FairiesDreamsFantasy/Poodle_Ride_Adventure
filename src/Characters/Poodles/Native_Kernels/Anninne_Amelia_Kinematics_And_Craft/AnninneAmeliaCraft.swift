// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct AnninneCraftSnapshot {
    public let poodleYOffset: Double
    public let headYOffset: Double
    public let tailAngleDeg: Double
    public let wavyHairDisplacement: Double
    public let noseMirrorRadiance: Double
}

public final class AnninneAmeliaSolver {
    public static let tailStanceDeg: Double = 45.0
    public static let pettingGain: Double = 1.040
    public static let gallopPeriodMs: Double = 400.0
    public static let echoPrimaryMs: Double = 120.0
    public static let echoSecondaryMs: Double = 250.0
    public static let pawPadRGB: UInt32 = 0xB83A14
    public static let shinyTanRGB: UInt32 = 0xD2A072

    private var phaseNorm: Double = 0.0

    public init() {}

    public static func wavyHairHarmonic(strandU: Double, phaseRad: Double, windVelocity: Double) -> Double {
        let u = min(max(strandU, 0.0), 1.0)
        let env = u * u * (1.25 - 0.25 * u)
        let h1 = sin(5.0 * Double.pi * u - phaseRad)
        let h2 = 0.48 * sin(10.0 * Double.pi * u - 1.4 * phaseRad + 0.35)
        let h3 = 0.22 * cos(15.0 * Double.pi * u - 2.1 * phaseRad)
        return env * (0.45 + 0.12 * abs(windVelocity)) * (h1 + h2 + h3)
    }

    public func step(dtMs: Double, riderLeanY: Double, windVelocity: Double, cosViewAngle: Double, galloping: Bool) -> AnninneCraftSnapshot {
        _ = riderLeanY
        let period = galloping ? Self.gallopPeriodMs : 1200.0
        phaseNorm = (phaseNorm + max(0.0, dtMs) / period).truncatingRemainder(dividingBy: 1.0)
        let phaseRad = 2.0 * Double.pi * phaseNorm
        let poodleY = galloping
            ? 3.15 * (0.70 * sin(phaseRad) + 0.30 * sin(3.0 * phaseRad))
            : 0.42 * sin(phaseRad)
        let ndh = min(max(cosViewAngle, 0.0), 1.0)
        return AnninneCraftSnapshot(
            poodleYOffset: poodleY,
            headYOffset: poodleY,
            tailAngleDeg: Self.tailStanceDeg,
            wavyHairDisplacement: Self.wavyHairHarmonic(strandU: 0.75, phaseRad: phaseRad, windVelocity: windVelocity),
            noseMirrorRadiance: 0.045 + 0.955 * pow(ndh, 28.0)
        )
    }
}
