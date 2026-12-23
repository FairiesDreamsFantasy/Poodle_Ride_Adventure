// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_pwkConstOne: Double = 3.5
public let pra_bb_pwkConstTwo: Double = 4.8
public let pra_bb_pwkConstThree: Double = 1.75

public struct PraBbPwkState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_pwkEvaluate(_ cantilever_ft: Double, _ slab_thick_ft: Double, _ rider_load_kg: Double) -> PraBbPwkState {
    let v1 = (abs(cantilever_ft) + pra_bb_pwkConstOne) * 0.5 + abs(slab_thick_ft) * 0.25
    let v2 = (abs(rider_load_kg) + pra_bb_pwkConstTwo + pra_bb_pwkConstThree) * 0.5
    return PraBbPwkState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_pwkVerify() -> Bool {
    let s = pra_bb_pwkEvaluate(6.0, 0.8, 120.0)
    return s.valid && s.val1 > 0.0
}
