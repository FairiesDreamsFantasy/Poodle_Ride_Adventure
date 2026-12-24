// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_obs_clrConstOne: Double = 0.0
public let pra_bb_obs_clrConstTwo: Double = 10.0
public let pra_bb_obs_clrConstThree: Double = 200.0

public struct PraBbObsClrState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_obs_clrEvaluate(_ player_dist_ft: Double, _ obstacle_dist_ft: Double, _ is_jumping_01: Double) -> PraBbObsClrState {
    let v1 = (abs(player_dist_ft) + pra_bb_obs_clrConstOne) * 0.5 + abs(obstacle_dist_ft) * 0.25
    let v2 = (abs(is_jumping_01) + pra_bb_obs_clrConstTwo + pra_bb_obs_clrConstThree) * 0.5
    return PraBbObsClrState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_obs_clrVerify() -> Bool {
    let s = pra_bb_obs_clrEvaluate(100.0, 105.0, 1.0)
    return s.valid && s.val1 > 0.0
}
