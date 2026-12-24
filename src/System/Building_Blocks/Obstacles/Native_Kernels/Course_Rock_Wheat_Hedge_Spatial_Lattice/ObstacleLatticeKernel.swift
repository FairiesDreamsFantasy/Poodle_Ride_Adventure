// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_obs_latConstOne: Double = 328.0
public let pra_bb_obs_latConstTwo: Double = 2624.0
public let pra_bb_obs_latConstThree: Double = 100.0

public struct PraBbObsLatState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_obs_latEvaluate(_ current_dist_ft: Double, _ next_obs_dist_ft: Double, _ course_len_ft: Double) -> PraBbObsLatState {
    let v1 = (abs(current_dist_ft) + pra_bb_obs_latConstOne) * 0.5 + abs(next_obs_dist_ft) * 0.25
    let v2 = (abs(course_len_ft) + pra_bb_obs_latConstTwo + pra_bb_obs_latConstThree) * 0.5
    return PraBbObsLatState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_obs_latVerify() -> Bool {
    let s = pra_bb_obs_latEvaluate(520.0, 600.0, 5000.0)
    return s.valid && s.val1 > 0.0
}
