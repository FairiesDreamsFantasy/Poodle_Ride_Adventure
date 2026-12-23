// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_strConstOne: Double = 24.0
public let pra_bb_strConstTwo: Double = 25.5
public let pra_bb_strConstThree: Double = 38.0

public struct PraBbStrState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_strEvaluate(_ riser_in: Double, _ tread_in: Double, _ stair_width_ft: Double) -> PraBbStrState {
    let v1 = (abs(riser_in) + pra_bb_strConstOne) * 0.5 + abs(tread_in) * 0.25
    let v2 = (abs(stair_width_ft) + pra_bb_strConstTwo + pra_bb_strConstThree) * 0.5
    return PraBbStrState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_strVerify() -> Bool {
    let s = pra_bb_strEvaluate(7.0, 11.0, 6.0)
    return s.valid && s.val1 > 0.0
}
