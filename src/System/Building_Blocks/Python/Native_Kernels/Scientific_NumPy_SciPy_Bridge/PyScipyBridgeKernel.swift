// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_pybConstOne: Double = 1e-9
public let pra_bb_pybConstTwo: Double = 1e6
public let pra_bb_pybConstThree: Double = 1.25

public struct PraBbPybState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_pybEvaluate(_ k11: Double, _ k12: Double, _ k22: Double) -> PraBbPybState {
    let v1 = (abs(k11) + pra_bb_pybConstOne) * 0.5 + abs(k12) * 0.25
    let v2 = (abs(k22) + pra_bb_pybConstTwo + pra_bb_pybConstThree) * 0.5
    return PraBbPybState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_pybVerify() -> Bool {
    let s = pra_bb_pybEvaluate(10.0, 2.0, 8.0)
    return s.valid && s.val1 > 0.0
}
