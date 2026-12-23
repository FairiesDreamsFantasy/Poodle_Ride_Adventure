// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_obs_pilConstOne: Double = 9.8696044
public let pra_bb_obs_pilConstTwo: Double = 1.65
public let pra_bb_obs_pilConstThree: Double = 12.0

public struct PraBbObsPilState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_obs_pilEvaluate(_ col_height_ft: Double, _ col_radius_ft: Double, _ axial_load_kn: Double) -> PraBbObsPilState {
    let v1 = (abs(col_height_ft) + pra_bb_obs_pilConstOne) * 0.5 + abs(col_radius_ft) * 0.25
    let v2 = (abs(axial_load_kn) + pra_bb_obs_pilConstTwo + pra_bb_obs_pilConstThree) * 0.5
    return PraBbObsPilState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_obs_pilVerify() -> Bool {
    let s = pra_bb_obs_pilEvaluate(12.0, 1.0, 150.0)
    return s.valid && s.val1 > 0.0
}
