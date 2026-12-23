// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_canConstOne: Double = 0.58
public let pra_bb_wld_canConstTwo: Double = 0.82
public let pra_bb_wld_canConstThree: Double = 0.24

public struct PraBbWldCanState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_canEvaluate(_ leaf_area_idx: Double, _ incident_par: Double, _ soil_moisture_01: Double) -> PraBbWldCanState {
    let v1 = (abs(leaf_area_idx) + pra_bb_wld_canConstOne) * 0.5 + abs(incident_par) * 0.25
    let v2 = (abs(soil_moisture_01) + pra_bb_wld_canConstTwo + pra_bb_wld_canConstThree) * 0.5
    return PraBbWldCanState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_canVerify() -> Bool {
    let s = pra_bb_wld_canEvaluate(3.0, 800.0, 0.55)
    return s.valid && s.val1 > 0.0
}
