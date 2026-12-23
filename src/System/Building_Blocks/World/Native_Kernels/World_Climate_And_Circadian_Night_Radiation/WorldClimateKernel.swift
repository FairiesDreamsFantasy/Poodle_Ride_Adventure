// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_clmConstOne: Double = 1361.0
public let pra_bb_wld_clmConstTwo: Double = 16.0
public let pra_bb_wld_clmConstThree: Double = 3.0

public struct PraBbWldClmState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_clmEvaluate(_ hour_0_24: Double, _ cloud_cover_01: Double, _ air_mass: Double) -> PraBbWldClmState {
    let v1 = (abs(hour_0_24) + pra_bb_wld_clmConstOne) * 0.5 + abs(cloud_cover_01) * 0.25
    let v2 = (abs(air_mass) + pra_bb_wld_clmConstTwo + pra_bb_wld_clmConstThree) * 0.5
    return PraBbWldClmState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_clmVerify() -> Bool {
    let s = pra_bb_wld_clmEvaluate(20.0, 0.2, 1.5)
    return s.valid && s.val1 > 0.0
}
