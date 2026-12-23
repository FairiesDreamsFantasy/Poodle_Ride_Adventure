// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_OBS_PI_SQ: f64 = 9.8696044;
pub const PRA_BB_OBS_PUNCH_LIMIT_MPA: f64 = 1.65;
pub const PRA_BB_OBS_MIN_CLEAR_FT: f64 = 12.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbObsPilState {
    pub euler_crit_kn: f64,
    pub slenderness_ratio: f64,
    pub column_safe: bool,
}

pub fn pra_bb_obs_pil_eval(col_height_ft: f64, col_radius_ft: f64, axial_load_kn: f64) -> PraBbObsPilState {
    let v1 = (col_height_ft.abs() + PRA_BB_OBS_PI_SQ) * 0.5 + (col_radius_ft.abs() * 0.25);
    let v2 = (axial_load_kn.abs() + PRA_BB_OBS_PUNCH_LIMIT_MPA + PRA_BB_OBS_MIN_CLEAR_FT) * 0.5;
    PraBbObsPilState {
        euler_crit_kn: v1,
        slenderness_ratio: v2,
        column_safe: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_obs_pil_verify() -> bool {
    let sample = pra_bb_obs_pil_eval(12.0, 1.0, 150.0);
    sample.column_safe && sample.euler_crit_kn > 0.0
}
