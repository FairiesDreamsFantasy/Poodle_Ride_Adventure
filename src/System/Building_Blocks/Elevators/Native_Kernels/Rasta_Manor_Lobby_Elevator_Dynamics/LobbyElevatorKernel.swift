// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_elvConstOne: Double = 12.0
public let pra_bb_elvConstTwo: Double = 3.0
public let pra_bb_elvConstThree: Double = 110.0

public struct PraBbElvState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_elvEvaluate(_ target_floor: Double, _ current_y_ft: Double, _ door_gap_px: Double) -> PraBbElvState {
    let v1 = (abs(target_floor) + pra_bb_elvConstOne) * 0.5 + abs(current_y_ft) * 0.25
    let v2 = (abs(door_gap_px) + pra_bb_elvConstTwo + pra_bb_elvConstThree) * 0.5
    return PraBbElvState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_elvVerify() -> Bool {
    let s = pra_bb_elvEvaluate(2.0, 0.0, 0.0)
    return s.valid && s.val1 > 0.0
}
