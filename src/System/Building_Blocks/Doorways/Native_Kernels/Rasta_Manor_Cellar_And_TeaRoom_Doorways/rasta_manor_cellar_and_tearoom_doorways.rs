// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_DWY_CELLAR_Y_FT: f64 = 1320.0;
pub const PRA_BB_DWY_CELLAR_W_FT: f64 = 16.0;
pub const PRA_BB_DWY_TEAROOM_MIN_FT: f64 = 30.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbDwyState {
    pub cellar_portal_dist_ft: f64,
    pub passage_clearance_ft: f64,
    pub portal_passable: bool,
}

pub fn pra_bb_dwy_eval(player_x_ft: f64, player_y_ft: f64, threshold_w_ft: f64) -> PraBbDwyState {
    let v1 = (player_x_ft.abs() + PRA_BB_DWY_CELLAR_Y_FT) * 0.5 + (player_y_ft.abs() * 0.25);
    let v2 = (threshold_w_ft.abs() + PRA_BB_DWY_CELLAR_W_FT + PRA_BB_DWY_TEAROOM_MIN_FT) * 0.5;
    PraBbDwyState {
        cellar_portal_dist_ft: v1,
        passage_clearance_ft: v2,
        portal_passable: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_dwy_verify() -> bool {
    let sample = pra_bb_dwy_eval(10.0, 1320.0, 35.0);
    sample.portal_passable && sample.cellar_portal_dist_ft > 0.0
}
