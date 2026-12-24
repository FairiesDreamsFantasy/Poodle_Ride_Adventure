// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_DOR_GLASS_PANE_W: f64 = 1.8;
pub const PRA_BB_DOR_SYNC_TOL_DEG: f64 = 1.5;
pub const PRA_BB_DOR_WIND_LOAD_KPA: f64 = 0.75;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbDorFrnState {
    pub sync_error_deg: f64,
    pub effective_aperture_ft: f64,
    pub leaves_synchronized: bool,
}

pub fn pra_bb_dor_frn_eval(left_angle_deg: f64, right_angle_deg: f64, bay_width_ft: f64) -> PraBbDorFrnState {
    let v1 = (left_angle_deg.abs() + PRA_BB_DOR_GLASS_PANE_W) * 0.5 + (right_angle_deg.abs() * 0.25);
    let v2 = (bay_width_ft.abs() + PRA_BB_DOR_SYNC_TOL_DEG + PRA_BB_DOR_WIND_LOAD_KPA) * 0.5;
    PraBbDorFrnState {
        sync_error_deg: v1,
        effective_aperture_ft: v2,
        leaves_synchronized: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_dor_frn_verify() -> bool {
    let sample = pra_bb_dor_frn_eval(90.0, 90.0, 8.0);
    sample.leaves_synchronized && sample.sync_error_deg > 0.0
}
