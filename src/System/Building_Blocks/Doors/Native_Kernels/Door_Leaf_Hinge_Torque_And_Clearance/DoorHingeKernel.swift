// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_dor_hngConstOne: Double = 30.0
public let pra_bb_dor_hngConstTwo: Double = 40.0
public let pra_bb_dor_hngConstThree: Double = 18.5

public struct PraBbDorHngState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_dor_hngEvaluate(_ leaf_width_ft: Double, _ open_angle_deg: Double, _ closer_damping: Double) -> PraBbDorHngState {
    let v1 = (abs(leaf_width_ft) + pra_bb_dor_hngConstOne) * 0.5 + abs(open_angle_deg) * 0.25
    let v2 = (abs(closer_damping) + pra_bb_dor_hngConstTwo + pra_bb_dor_hngConstThree) * 0.5
    return PraBbDorHngState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_dor_hngVerify() -> Bool {
    let s = pra_bb_dor_hngEvaluate(32.0, 90.0, 1.2)
    return s.valid && s.val1 > 0.0
}
