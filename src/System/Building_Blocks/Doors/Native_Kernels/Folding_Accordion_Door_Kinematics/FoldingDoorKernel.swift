// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_dor_fldConstOne: Double = 6.0
public let pra_bb_dor_fldConstTwo: Double = 0.18
public let pra_bb_dor_fldConstThree: Double = 1.8

public struct PraBbDorFldState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_dor_fldEvaluate(_ total_span_ft: Double, _ fold_fraction_01: Double, _ panel_count: Double) -> PraBbDorFldState {
    let v1 = (abs(total_span_ft) + pra_bb_dor_fldConstOne) * 0.5 + abs(fold_fraction_01) * 0.25
    let v2 = (abs(panel_count) + pra_bb_dor_fldConstTwo + pra_bb_dor_fldConstThree) * 0.5
    return PraBbDorFldState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_dor_fldVerify() -> Bool {
    let s = pra_bb_dor_fldEvaluate(12.0, 1.0, 6.0)
    return s.valid && s.val1 > 0.0
}
