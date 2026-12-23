// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct HeadCouplerResult {
    public let poodleYOffset: Double
    public let riderLeanYOffset: Double
    public let headYOffset: Double
    public let cervicalPitchCompRad: Double
    public let collarTensionN: Double
}

public enum HeadStabilityCouplerSolver {
    public static let maxLeanRad: Double = 0.6632251157578452
    public static let collarStiffness: Double = 185.0
    public static let collarDamping: Double = 24.5

    public static func solve(
        poodleYOffset: Double,
        riderLeanAngleRad: Double,
        riderMassKg: Double,
        gallopAccelMps2: Double
    ) -> HeadCouplerResult {
        let theta = min(max(riderLeanAngleRad, 0.0), maxLeanRad)
        let mass = max(12.0, riderMassKg)
        let riderDrop = -0.48 * (1.0 - cos(theta)) * (1.0 + 0.002 * mass)
        let gripExt = theta / maxLeanRad
        let tension = max(0.0,
            collarStiffness * (0.12 * gripExt)
                + collarDamping * (0.05 * sin(theta))
                + 14.0 * abs(gallopAccelMps2) * sin(theta))
        return HeadCouplerResult(
            poodleYOffset: poodleYOffset,
            riderLeanYOffset: poodleYOffset + riderDrop,
            headYOffset: poodleYOffset,
            cervicalPitchCompRad: -theta * 0.65,
            collarTensionN: tension
        )
    }
}
