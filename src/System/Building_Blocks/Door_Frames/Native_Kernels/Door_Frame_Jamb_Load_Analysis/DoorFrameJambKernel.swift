// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_dfrConstOne: Double = 20.0
public let pra_bb_dfrConstTwo: Double = 20.0
public let pra_bb_dfrConstThree: Double = 360.0

public struct PraBbDfrState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_dfrEvaluate(_ opening_width_ft: Double, _ header_load_kn: Double, _ jamb_modulus_gpa: Double) -> PraBbDfrState {
    let v1 = (abs(opening_width_ft) + pra_bb_dfrConstOne) * 0.5 + abs(header_load_kn) * 0.25
    let v2 = (abs(jamb_modulus_gpa) + pra_bb_dfrConstTwo + pra_bb_dfrConstThree) * 0.5
    return PraBbDfrState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_dfrVerify() -> Bool {
    let s = pra_bb_dfrEvaluate(16.0, 12.0, 20.0)
    return s.valid && s.val1 > 0.0
}
