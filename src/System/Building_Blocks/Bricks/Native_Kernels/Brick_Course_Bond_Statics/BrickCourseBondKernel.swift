// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_brkConstOne: Double = 0.50
public let pra_bb_brkConstTwo: Double = 0.20
public let pra_bb_brkConstThree: Double = 0.50

public struct PraBbBrkState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_brkEvaluate(_ wall_span_ft: Double, _ wall_height_ft: Double, _ mortar_thickness_ft: Double) -> PraBbBrkState {
    let v1 = (abs(wall_span_ft) + pra_bb_brkConstOne) * 0.5 + abs(wall_height_ft) * 0.25
    let v2 = (abs(mortar_thickness_ft) + pra_bb_brkConstTwo + pra_bb_brkConstThree) * 0.5
    return PraBbBrkState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_brkVerify() -> Bool {
    let s = pra_bb_brkEvaluate(20.0, 10.0, 0.025)
    return s.valid && s.val1 > 0.0
}
