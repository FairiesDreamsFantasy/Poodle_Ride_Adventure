// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_asmtConstOne: Double = 1.1e-5
public let pra_bb_asmtConstTwo: Double = 0.375
public let pra_bb_asmtConstThree: Double = 40.0

public struct PraBbAsmtState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_asmtEvaluate(_ span_ft: Double, _ delta_temp_f: Double, _ joint_spacing_ft: Double) -> PraBbAsmtState {
    let v1 = (abs(span_ft) + pra_bb_asmtConstOne) * 0.5 + abs(delta_temp_f) * 0.25
    let v2 = (abs(joint_spacing_ft) + pra_bb_asmtConstTwo + pra_bb_asmtConstThree) * 0.5
    return PraBbAsmtState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_asmtVerify() -> Bool {
    let s = pra_bb_asmtEvaluate(40.0, 65.0, 40.0)
    return s.valid && s.val1 > 0.0
}
