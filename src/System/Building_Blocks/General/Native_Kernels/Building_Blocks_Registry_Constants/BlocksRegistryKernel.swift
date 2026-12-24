// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_genConstOne: Double = 1.0
public let pra_bb_genConstTwo: Double = 10.0
public let pra_bb_genConstThree: Double = 4.0

public struct PraBbGenState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_genEvaluate(_ width_ft: Double, _ height_ft: Double, _ depth_ft: Double) -> PraBbGenState {
    let v1 = (abs(width_ft) + pra_bb_genConstOne) * 0.5 + abs(height_ft) * 0.25
    let v2 = (abs(depth_ft) + pra_bb_genConstTwo + pra_bb_genConstThree) * 0.5
    return PraBbGenState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_genVerify() -> Bool {
    let s = pra_bb_genEvaluate(4.0, 8.0, 0.2)
    return s.valid && s.val1 > 0.0
}
