// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public struct PoodleCollarStrapSpec {
    public let stiffnessNPerM: Double, dampingNsPerM: Double, restSlackM: Double, yieldLoadN: Double
}

public struct PoodleGraspSolution {
    public let tensileForceN: Double, safetyFactor: Double, hapticLowFreq01: Double, hapticHighFreq01: Double
    public let headYM: Double, riderLeanYM: Double, graspEngaged: Bool, overYieldWarning: Bool
}

public enum PoodleCollarGraspHaptic {
    public static func defaultStrap(leather: Bool = true) -> PoodleCollarStrapSpec {
        leather ? .init(stiffnessNPerM: 640.0, dampingNsPerM: 26.0, restSlackM: 0.045, yieldLoadN: 780.0)
                : .init(stiffnessNPerM: 480.0, dampingNsPerM: 19.0, restSlackM: 0.055, yieldLoadN: 620.0)
    }

    public static func solve(strap: PoodleCollarStrapSpec, dispM: Double, velMps: Double, poodleYM: Double, riderLeanYM: Double, isCrafted: Bool, grasping: Bool) -> PoodleGraspSolution {
        guard isCrafted && grasping else {
            return .init(tensileForceN: 0, safetyFactor: 99, hapticLowFreq01: 0, hapticHighFreq01: 0, headYM: poodleYM, riderLeanYM: riderLeanYM, graspEngaged: false, overYieldWarning: false)
        }
        let stretch = max(0.0, dispM - strap.restSlackM)
        let force = stretch > 0.0 ? max(0.0, strap.stiffnessNPerM * stretch + strap.dampingNsPerM * velMps) : 0.0
        let yLoad = max(50.0, strap.yieldLoadN)
        let ratio = min(1.5, force / yLoad)
        return .init(
            tensileForceN: force,
            safetyFactor: force > 1e-6 ? yLoad / force : 99.0,
            hapticLowFreq01: min(1.0, max(0.0, 0.85 * ratio)),
            hapticHighFreq01: min(1.0, max(0.0, 0.45 * ratio + 0.12 * min(1.0, abs(velMps)))),
            headYM: poodleYM,
            riderLeanYM: riderLeanYM,
            graspEngaged: true,
            overYieldWarning: force > yLoad
        )
    }
}
