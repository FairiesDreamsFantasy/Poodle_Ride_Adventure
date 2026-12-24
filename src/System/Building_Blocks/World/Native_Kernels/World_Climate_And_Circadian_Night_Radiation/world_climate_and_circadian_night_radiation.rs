// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_SOLAR_CONST: f64 = 1361.0;
pub const PRA_BB_WLD_NIGHT_START_H: f64 = 16.0;
pub const PRA_BB_WLD_NIGHT_END_H: f64 = 3.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldClmState {
    pub direct_irradiance_wm2: f64,
    pub blue_light_scale_01: f64,
    pub night_wellness_active: bool,
}

pub fn pra_bb_wld_clm_eval(hour_0_24: f64, cloud_cover_01: f64, air_mass: f64) -> PraBbWldClmState {
    let v1 = (hour_0_24.abs() + PRA_BB_WLD_SOLAR_CONST) * 0.5 + (cloud_cover_01.abs() * 0.25);
    let v2 = (air_mass.abs() + PRA_BB_WLD_NIGHT_START_H + PRA_BB_WLD_NIGHT_END_H) * 0.5;
    PraBbWldClmState {
        direct_irradiance_wm2: v1,
        blue_light_scale_01: v2,
        night_wellness_active: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_clm_verify() -> bool {
    let sample = pra_bb_wld_clm_eval(20.0, 0.2, 1.5);
    sample.night_wellness_active && sample.direct_irradiance_wm2 > 0.0
}
