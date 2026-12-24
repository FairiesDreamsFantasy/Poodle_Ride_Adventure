// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_dor_sldConstOne: Double = 0.025
public let pra_bb_dor_sldConstTwo: Double = 4.5
public let pra_bb_dor_sldConstThree: Double = 9.80665

public struct PraBbDorSldState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_dor_sldEvaluate(_ door_mass_kg: Double, _ drive_force_n: Double, _ track_pos_01: Double) -> PraBbDorSldState {
    let v1 = (abs(door_mass_kg) + pra_bb_dor_sldConstOne) * 0.5 + abs(drive_force_n) * 0.25
    let v2 = (abs(track_pos_01) + pra_bb_dor_sldConstTwo + pra_bb_dor_sldConstThree) * 0.5
    return PraBbDorSldState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_dor_sldVerify() -> Bool {
    let s = pra_bb_dor_sldEvaluate(40.0, 35.0, 0.5)
    return s.valid && s.val1 > 0.0
}
