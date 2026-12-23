// SPDX-License-Identifier: GPL-3.0-or-later
import Foundation

public let pra_bb_wld_geoConstOne: Double = 34.0
public let pra_bb_wld_geoConstTwo: Double = 5.670374e-8
public let pra_bb_wld_geoConstThree: Double = 0.18

public struct PraBbWldGeoState {
    public let val1: Double
    public let val2: Double
    public let valid: Bool
}

public func pra_bb_wld_geoEvaluate(_ slope_deg: Double, _ cavern_vol_m3: Double, _ cavern_surf_m2: Double) -> PraBbWldGeoState {
    let v1 = (abs(slope_deg) + pra_bb_wld_geoConstOne) * 0.5 + abs(cavern_vol_m3) * 0.25
    let v2 = (abs(cavern_surf_m2) + pra_bb_wld_geoConstTwo + pra_bb_wld_geoConstThree) * 0.5
    return PraBbWldGeoState(val1: v1, val2: v2, valid: v1.isFinite && v2.isFinite && v1 > 0.0)
}

public func pra_bb_wld_geoVerify() -> Bool {
    let s = pra_bb_wld_geoEvaluate(22.0, 1800.0, 900.0)
    return s.valid && s.val1 > 0.0
}
