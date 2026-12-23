// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_ocnConstOne: Double = 1025.0
public let pra_bb_wld_ocnConstTwo: Double = 9.80665
public let pra_bb_wld_ocnConstThree: Double = 101.325

public struct PraBbWldOcnState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_ocnEvaluate(_ wavelength_m: Double, _ water_depth_m: Double, _ wave_height_m: Double) -> PraBbWldOcnState {
    let v1 = (abs(wavelength_m) + pra_bb_wld_ocnConstOne) * 0.5 + abs(water_depth_m) * 0.25
    let v2 = (abs(wave_height_m) + pra_bb_wld_ocnConstTwo + pra_bb_wld_ocnConstThree) * 0.5
    return PraBbWldOcnState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_ocnVerify() -> Bool {
    let s = pra_bb_wld_ocnEvaluate(20.0, 15.0, 1.2)
    return s.valid && s.val1 > 0.0
}
