// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_flrConstOne: Double = 1.48e6
public let pra_bb_flrConstTwo: Double = 0.42
public let pra_bb_flrConstThree: Double = 0.55

public struct PraBbFlrState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_flrEvaluate(_ density_kg_m3: Double, _ wavespeed_mps: Double, _ surface_mu: Double) -> PraBbFlrState {
    let v1 = (abs(density_kg_m3) + pra_bb_flrConstOne) * 0.5 + abs(wavespeed_mps) * 0.25
    let v2 = (abs(surface_mu) + pra_bb_flrConstTwo + pra_bb_flrConstThree) * 0.5
    return PraBbFlrState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_flrVerify() -> Bool {
    let s = pra_bb_flrEvaluate(2400.0, 5100.0, 0.60)
    return s.valid && s.val1 > 0.0
}
