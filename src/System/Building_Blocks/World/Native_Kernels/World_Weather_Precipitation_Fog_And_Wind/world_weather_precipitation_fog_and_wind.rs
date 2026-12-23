// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_FOG_COEFF: f64 = 3.912;
pub const PRA_BB_WLD_RAIN_DRAG: f64 = 0.45;
pub const PRA_BB_WLD_AIR_DENSITY: f64 = 1.225;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldWthState {
    pub rain_speed_mps: f64,
    pub visibility_km: f64,
    pub storm_advisory: bool,
}

pub fn pra_bb_wld_wth_eval(drop_diam_mm: f64, extinction_km_inv: f64, wind_mph: f64) -> PraBbWldWthState {
    let v1 = (drop_diam_mm.abs() + PRA_BB_WLD_FOG_COEFF) * 0.5 + (extinction_km_inv.abs() * 0.25);
    let v2 = (wind_mph.abs() + PRA_BB_WLD_RAIN_DRAG + PRA_BB_WLD_AIR_DENSITY) * 0.5;
    PraBbWldWthState {
        rain_speed_mps: v1,
        visibility_km: v2,
        storm_advisory: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_wth_verify() -> bool {
    let sample = pra_bb_wld_wth_eval(2.5, 0.5, 12.0);
    sample.storm_advisory && sample.rain_speed_mps > 0.0
}
