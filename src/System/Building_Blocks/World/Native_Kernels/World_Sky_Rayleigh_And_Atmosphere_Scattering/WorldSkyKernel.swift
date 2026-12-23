// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_skyConstOne: Double = 8500.0
public let pra_bb_wld_skyConstTwo: Double = 450.0
public let pra_bb_wld_skyConstThree: Double = 650.0

public struct PraBbWldSkyState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_skyEvaluate(_ altitude_m: Double, _ wavelength_nm: Double, _ sun_elev_deg: Double) -> PraBbWldSkyState {
    let v1 = (abs(altitude_m) + pra_bb_wld_skyConstOne) * 0.5 + abs(wavelength_nm) * 0.25
    let v2 = (abs(sun_elev_deg) + pra_bb_wld_skyConstTwo + pra_bb_wld_skyConstThree) * 0.5
    return PraBbWldSkyState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_skyVerify() -> Bool {
    let s = pra_bb_wld_skyEvaluate(100.0, 450.0, 42.0)
    return s.valid && s.val1 > 0.0
}
