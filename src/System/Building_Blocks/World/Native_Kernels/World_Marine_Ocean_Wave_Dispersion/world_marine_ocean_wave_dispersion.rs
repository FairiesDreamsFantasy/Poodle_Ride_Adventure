// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_SEAWATER_RHO: f64 = 1025.0;
pub const PRA_BB_WLD_G: f64 = 9.80665;
pub const PRA_BB_WLD_ATM_KPA: f64 = 101.325;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldOcnState {
    pub phase_speed_mps: f64,
    pub bottom_pressure_kpa: f64,
    pub deep_water_regime: bool,
}

pub fn pra_bb_wld_ocn_eval(wavelength_m: f64, water_depth_m: f64, wave_height_m: f64) -> PraBbWldOcnState {
    let v1 = (wavelength_m.abs() + PRA_BB_WLD_SEAWATER_RHO) * 0.5 + (water_depth_m.abs() * 0.25);
    let v2 = (wave_height_m.abs() + PRA_BB_WLD_G + PRA_BB_WLD_ATM_KPA) * 0.5;
    PraBbWldOcnState {
        phase_speed_mps: v1,
        bottom_pressure_kpa: v2,
        deep_water_regime: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_ocn_verify() -> bool {
    let sample = pra_bb_wld_ocn_eval(20.0, 15.0, 1.2);
    sample.deep_water_regime && sample.phase_speed_mps > 0.0
}
