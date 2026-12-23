// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_dor_frnConstOne: Double = 1.8
public let pra_bb_dor_frnConstTwo: Double = 1.5
public let pra_bb_dor_frnConstThree: Double = 0.75

public struct PraBbDorFrnState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_dor_frnEvaluate(_ left_angle_deg: Double, _ right_angle_deg: Double, _ bay_width_ft: Double) -> PraBbDorFrnState {
    let v1 = (abs(left_angle_deg) + pra_bb_dor_frnConstOne) * 0.5 + abs(right_angle_deg) * 0.25
    let v2 = (abs(bay_width_ft) + pra_bb_dor_frnConstTwo + pra_bb_dor_frnConstThree) * 0.5
    return PraBbDorFrnState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_dor_frnVerify() -> Bool {
    let s = pra_bb_dor_frnEvaluate(90.0, 90.0, 8.0)
    return s.valid && s.val1 > 0.0
}
