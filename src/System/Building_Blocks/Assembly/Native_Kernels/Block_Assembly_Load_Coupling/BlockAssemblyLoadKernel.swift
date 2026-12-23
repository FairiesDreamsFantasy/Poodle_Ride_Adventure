// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_asmConstOne: Double = 0.50
public let pra_bb_asmConstTwo: Double = 48.0
public let pra_bb_asmConstThree: Double = 9.80665

public struct PraBbAsmState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_asmEvaluate(_ course_count: Double, _ block_mass_kg: Double, _ lateral_wind_kn: Double) -> PraBbAsmState {
    let v1 = (abs(course_count) + pra_bb_asmConstOne) * 0.5 + abs(block_mass_kg) * 0.25
    let v2 = (abs(lateral_wind_kn) + pra_bb_asmConstTwo + pra_bb_asmConstThree) * 0.5
    return PraBbAsmState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_asmVerify() -> Bool {
    let s = pra_bb_asmEvaluate(12.0, 2.4, 0.02)
    return s.valid && s.val1 > 0.0
}
