// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_hydConstOne: Double = 0.035
public let pra_bb_wld_hydConstTwo: Double = 9.80665
public let pra_bb_wld_hydConstThree: Double = 12.0

public struct PraBbWldHydState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_hydEvaluate(_ hyd_radius_m: Double, _ channel_slope: Double, _ channel_area_m2: Double) -> PraBbWldHydState {
    let v1 = (abs(hyd_radius_m) + pra_bb_wld_hydConstOne) * 0.5 + abs(channel_slope) * 0.25
    let v2 = (abs(channel_area_m2) + pra_bb_wld_hydConstTwo + pra_bb_wld_hydConstThree) * 0.5
    return PraBbWldHydState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_hydVerify() -> Bool {
    let s = pra_bb_wld_hydEvaluate(1.2, 0.001, 24.0)
    return s.valid && s.val1 > 0.0
}
