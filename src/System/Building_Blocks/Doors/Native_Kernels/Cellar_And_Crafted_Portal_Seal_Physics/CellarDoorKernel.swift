// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_dor_celConstOne: Double = 1320.0
public let pra_bb_dor_celConstTwo: Double = 20.0
public let pra_bb_dor_celConstThree: Double = 16.0

public struct PraBbDorCelState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_dor_celEvaluate(_ gasket_comp_01: Double, _ pressure_diff_pa: Double, _ latch_engage_01: Double) -> PraBbDorCelState {
    let v1 = (abs(gasket_comp_01) + pra_bb_dor_celConstOne) * 0.5 + abs(pressure_diff_pa) * 0.25
    let v2 = (abs(latch_engage_01) + pra_bb_dor_celConstTwo + pra_bb_dor_celConstThree) * 0.5
    return PraBbDorCelState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_dor_celVerify() -> Bool {
    let s = pra_bb_dor_celEvaluate(0.92, 25.0, 1.0)
    return s.valid && s.val1 > 0.0
}
