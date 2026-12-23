// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_obs_teaConstOne: Double = 200.0
public let pra_bb_obs_teaConstTwo: Double = 24.0
public let pra_bb_obs_teaConstThree: Double = 30.0

public struct PraBbObsTeaState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_obs_teaEvaluate(_ table_y_ft: Double, _ table_radius_ft: Double, _ door_width_ft: Double) -> PraBbObsTeaState {
    let v1 = (abs(table_y_ft) + pra_bb_obs_teaConstOne) * 0.5 + abs(table_radius_ft) * 0.25
    let v2 = (abs(door_width_ft) + pra_bb_obs_teaConstTwo + pra_bb_obs_teaConstThree) * 0.5
    return PraBbObsTeaState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_obs_teaVerify() -> Bool {
    let s = pra_bb_obs_teaEvaluate(160.0, 8.0, 35.0)
    return s.valid && s.val1 > 0.0
}
