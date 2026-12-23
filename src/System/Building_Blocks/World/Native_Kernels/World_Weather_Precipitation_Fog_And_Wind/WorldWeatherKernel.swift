// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_wthConstOne: Double = 3.912
public let pra_bb_wld_wthConstTwo: Double = 0.45
public let pra_bb_wld_wthConstThree: Double = 1.225

public struct PraBbWldWthState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_wthEvaluate(_ drop_diam_mm: Double, _ extinction_km_inv: Double, _ wind_mph: Double) -> PraBbWldWthState {
    let v1 = (abs(drop_diam_mm) + pra_bb_wld_wthConstOne) * 0.5 + abs(extinction_km_inv) * 0.25
    let v2 = (abs(wind_mph) + pra_bb_wld_wthConstTwo + pra_bb_wld_wthConstThree) * 0.5
    return PraBbWldWthState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_wthVerify() -> Bool {
    let s = pra_bb_wld_wthEvaluate(2.5, 0.5, 12.0)
    return s.valid && s.val1 > 0.0
}
