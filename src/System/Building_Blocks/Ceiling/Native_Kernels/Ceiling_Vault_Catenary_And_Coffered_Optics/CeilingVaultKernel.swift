// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_clg_vltConstOne: Double = 10.0
public let pra_bb_clg_vltConstTwo: Double = 4.0
public let pra_bb_clg_vltConstThree: Double = 4.0

public struct PraBbClgVltState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_clg_vltEvaluate(_ norm_x_01: Double, _ vault_rise_ft: Double, _ panel_depth_ft: Double) -> PraBbClgVltState {
    let v1 = (abs(norm_x_01) + pra_bb_clg_vltConstOne) * 0.5 + abs(vault_rise_ft) * 0.25
    let v2 = (abs(panel_depth_ft) + pra_bb_clg_vltConstTwo + pra_bb_clg_vltConstThree) * 0.5
    return PraBbClgVltState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_clg_vltVerify() -> Bool {
    let s = pra_bb_clg_vltEvaluate(0.0, 4.0, 0.5)
    return s.valid && s.val1 > 0.0
}
