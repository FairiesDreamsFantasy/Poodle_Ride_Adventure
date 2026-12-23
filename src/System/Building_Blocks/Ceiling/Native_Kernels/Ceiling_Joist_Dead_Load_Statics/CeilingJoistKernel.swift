// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_clg_jstConstOne: Double = 16.0
public let pra_bb_clg_jstConstTwo: Double = 85.0
public let pra_bb_clg_jstConstThree: Double = 240.0

public struct PraBbClgJstState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_clg_jstEvaluate(_ joist_span_ft: Double, _ dead_load_kpa: Double, _ chandelier_kg: Double) -> PraBbClgJstState {
    let v1 = (abs(joist_span_ft) + pra_bb_clg_jstConstOne) * 0.5 + abs(dead_load_kpa) * 0.25
    let v2 = (abs(chandelier_kg) + pra_bb_clg_jstConstTwo + pra_bb_clg_jstConstThree) * 0.5
    return PraBbClgJstState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_clg_jstVerify() -> Bool {
    let s = pra_bb_clg_jstEvaluate(16.0, 1.5, 25.0)
    return s.valid && s.val1 > 0.0
}
