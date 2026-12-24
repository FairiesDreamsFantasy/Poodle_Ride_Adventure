// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct AbigailFrame {
    public let poodleYOffset: Double
    public let headYOffset: Double
    public let coatShading: Double
    public let noseMirrorRadiance: Double
}

public final class AbigailMarigoldSolver {
    public static let pettingGain: Double = 1.050
    public static let gallopPeriodMs: Double = 300.0
    public static let echoPrimaryMs: Double = 150.0
    public static let echoSecondaryMs: Double = 300.0
    public static let slenderHeadAspect: Double = 0.72
    public static let barkPitchHz: Double = 715.0

    private var phaseNorm: Double = 0.0

    public init() {}

    public func step(dtMs: Double, riderLeanY: Double, lightDotN: Double, cosView: Double, galloping: Bool) -> AbigailFrame {
        _ = riderLeanY
        let period = galloping ? Self.gallopPeriodMs : 1120.0
        phaseNorm = (phaseNorm + max(0.0, dtMs) / period).truncatingRemainder(dividingBy: 1.0)
        let poodleY = galloping
            ? 3.05 * (0.65 * sin(2.0 * Double.pi * phaseNorm) + 0.35 * sin(6.0 * Double.pi * phaseNorm - 0.15))
            : 0.40 * sin(2.0 * Double.pi * phaseNorm)
        let nl = min(max(lightDotN, 0.0), 1.0)
        let shade = min(max(0.874 * pow(0.5 * nl + 0.5, 2.0), 0.18), 1.0)
        let ndh = min(max(cosView, 0.0), 1.0)
        return AbigailFrame(
            poodleYOffset: poodleY,
            headYOffset: poodleY,
            coatShading: shade,
            noseMirrorRadiance: 0.044 + 0.956 * pow(ndh, 28.0)
        )
    }
}
