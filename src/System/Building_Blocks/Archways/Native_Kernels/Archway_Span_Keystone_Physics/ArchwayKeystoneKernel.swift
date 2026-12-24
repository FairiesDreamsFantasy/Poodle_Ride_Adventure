// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_archConstOne: Double = 16.0
public let pra_bb_archConstTwo: Double = 0.62
public let pra_bb_archConstThree: Double = 1.50

public struct PraBbArchState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_archEvaluate(_ span_ft: Double, _ rise_ft: Double, _ crown_load_kn: Double) -> PraBbArchState {
    let v1 = (abs(span_ft) + pra_bb_archConstOne) * 0.5 + abs(rise_ft) * 0.25
    let v2 = (abs(crown_load_kn) + pra_bb_archConstTwo + pra_bb_archConstThree) * 0.5
    return PraBbArchState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_archVerify() -> Bool {
    let s = pra_bb_archEvaluate(16.0, 4.0, 32.0)
    return s.valid && s.val1 > 0.0
}
