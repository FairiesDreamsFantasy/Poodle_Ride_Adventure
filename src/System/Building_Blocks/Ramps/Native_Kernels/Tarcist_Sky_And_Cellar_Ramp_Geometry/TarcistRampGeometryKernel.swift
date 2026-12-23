// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_rmpConstOne: Double = 19.5
public let pra_bb_rmpConstTwo: Double = 60.0
public let pra_bb_rmpConstThree: Double = 50.0

public struct PraBbRmpState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_rmpEvaluate(_ pos_x_ft: Double, _ rise_ft: Double, _ run_ft: Double) -> PraBbRmpState {
    let v1 = (abs(pos_x_ft) + pra_bb_rmpConstOne) * 0.5 + abs(rise_ft) * 0.25
    let v2 = (abs(run_ft) + pra_bb_rmpConstTwo + pra_bb_rmpConstThree) * 0.5
    return PraBbRmpState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_rmpVerify() -> Bool {
    let s = pra_bb_rmpEvaluate(10.0, 12.0, 60.0)
    return s.valid && s.val1 > 0.0
}
