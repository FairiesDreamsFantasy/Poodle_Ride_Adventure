// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_clg_bafConstOne: Double = 6.0
public let pra_bb_clg_bafConstTwo: Double = 6.0
public let pra_bb_clg_bafConstThree: Double = 0.85

public struct PraBbClgBafState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_clg_bafEvaluate(_ room_area_ft2: Double, _ baffle_coverage_01: Double, _ time_sec: Double) -> PraBbClgBafState {
    let v1 = (abs(room_area_ft2) + pra_bb_clg_bafConstOne) * 0.5 + abs(baffle_coverage_01) * 0.25
    let v2 = (abs(time_sec) + pra_bb_clg_bafConstTwo + pra_bb_clg_bafConstThree) * 0.5
    return PraBbClgBafState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_clg_bafVerify() -> Bool {
    let s = pra_bb_clg_bafEvaluate(400.0, 0.60, 1.0)
    return s.valid && s.val1 > 0.0
}
