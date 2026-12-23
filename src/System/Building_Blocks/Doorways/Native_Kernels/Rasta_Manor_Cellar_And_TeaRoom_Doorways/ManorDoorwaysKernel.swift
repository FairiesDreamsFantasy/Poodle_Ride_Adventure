// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_dwyConstOne: Double = 1320.0
public let pra_bb_dwyConstTwo: Double = 16.0
public let pra_bb_dwyConstThree: Double = 30.0

public struct PraBbDwyState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_dwyEvaluate(_ player_x_ft: Double, _ player_y_ft: Double, _ threshold_w_ft: Double) -> PraBbDwyState {
    let v1 = (abs(player_x_ft) + pra_bb_dwyConstOne) * 0.5 + abs(player_y_ft) * 0.25
    let v2 = (abs(threshold_w_ft) + pra_bb_dwyConstTwo + pra_bb_dwyConstThree) * 0.5
    return PraBbDwyState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_dwyVerify() -> Bool {
    let s = pra_bb_dwyEvaluate(10.0, 1320.0, 35.0)
    return s.valid && s.val1 > 0.0
}
