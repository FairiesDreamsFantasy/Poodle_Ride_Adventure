// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_walConstOne: Double = 14.5
public let pra_bb_walConstTwo: Double = 47.2
public let pra_bb_walConstThree: Double = 6.5

public struct PraBbWalState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_walEvaluate(_ surface_mass_kg_m2: Double, _ freq_hz: Double, _ foam_depth_ft: Double) -> PraBbWalState {
    let v1 = (abs(surface_mass_kg_m2) + pra_bb_walConstOne) * 0.5 + abs(freq_hz) * 0.25
    let v2 = (abs(foam_depth_ft) + pra_bb_walConstTwo + pra_bb_walConstThree) * 0.5
    return PraBbWalState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_walVerify() -> Bool {
    let s = pra_bb_walEvaluate(45.0, 1000.0, 0.3)
    return s.valid && s.val1 > 0.0
}
