// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_urbConstOne: Double = 8.0
public let pra_bb_wld_urbConstTwo: Double = 24.0
public let pra_bb_wld_urbConstThree: Double = 400.0

public struct PraBbWldUrbState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_urbEvaluate(_ block_width_ft: Double, _ sidewalk_w_ft: Double, _ pedestrian_count: Double) -> PraBbWldUrbState {
    let v1 = (abs(block_width_ft) + pra_bb_wld_urbConstOne) * 0.5 + abs(sidewalk_w_ft) * 0.25
    let v2 = (abs(pedestrian_count) + pra_bb_wld_urbConstTwo + pra_bb_wld_urbConstThree) * 0.5
    return PraBbWldUrbState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_urbVerify() -> Bool {
    let s = pra_bb_wld_urbEvaluate(400.0, 10.0, 80.0)
    return s.valid && s.val1 > 0.0
}
