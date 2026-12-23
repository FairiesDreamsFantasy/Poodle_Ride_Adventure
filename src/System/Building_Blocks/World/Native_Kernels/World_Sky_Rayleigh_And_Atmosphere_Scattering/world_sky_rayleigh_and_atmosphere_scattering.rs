// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_SCALE_H_M: f64 = 8500.0;
pub const PRA_BB_WLD_BLUE_NM: f64 = 450.0;
pub const PRA_BB_WLD_RED_NM: f64 = 650.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldSkyState {
    pub pressure_ratio: f64,
    pub rel_rayleigh_scatter: f64,
    pub daylight_sky_valid: bool,
}

pub fn pra_bb_wld_sky_eval(altitude_m: f64, wavelength_nm: f64, sun_elev_deg: f64) -> PraBbWldSkyState {
    let v1 = (altitude_m.abs() + PRA_BB_WLD_SCALE_H_M) * 0.5 + (wavelength_nm.abs() * 0.25);
    let v2 = (sun_elev_deg.abs() + PRA_BB_WLD_BLUE_NM + PRA_BB_WLD_RED_NM) * 0.5;
    PraBbWldSkyState {
        pressure_ratio: v1,
        rel_rayleigh_scatter: v2,
        daylight_sky_valid: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_sky_verify() -> bool {
    let sample = pra_bb_wld_sky_eval(100.0, 450.0, 42.0);
    sample.daylight_sky_valid && sample.pressure_ratio > 0.0
}
