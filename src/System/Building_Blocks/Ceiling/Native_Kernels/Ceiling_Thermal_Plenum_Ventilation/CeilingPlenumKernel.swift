// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_clg_plnConstOne: Double = 4.0
public let pra_bb_clg_plnConstTwo: Double = 1.005
public let pra_bb_clg_plnConstThree: Double = 1.204

public struct PraBbClgPlnState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_clg_plnEvaluate(_ volume_m3: Double, _ flow_m3_per_hr: Double, _ solar_gain_kw: Double) -> PraBbClgPlnState {
    let v1 = (abs(volume_m3) + pra_bb_clg_plnConstOne) * 0.5 + abs(flow_m3_per_hr) * 0.25
    let v2 = (abs(solar_gain_kw) + pra_bb_clg_plnConstTwo + pra_bb_clg_plnConstThree) * 0.5
    return PraBbClgPlnState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_clg_plnVerify() -> Bool {
    let s = pra_bb_clg_plnEvaluate(200.0, 1200.0, 1.5)
    return s.valid && s.val1 > 0.0
}
