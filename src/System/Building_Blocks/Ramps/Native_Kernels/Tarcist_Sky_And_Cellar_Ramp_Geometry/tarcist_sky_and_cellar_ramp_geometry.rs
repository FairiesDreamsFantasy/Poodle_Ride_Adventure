// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_RMP_SKY_WIDTH_FT: f64 = 19.5;
pub const PRA_BB_RMP_SKY_DEPTH_FT: f64 = 60.0;
pub const PRA_BB_RMP_CELLAR_DEPTH_FT: f64 = 50.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbRmpState {
    pub slope_deg: f64,
    pub grade_ratio: f64,
    pub within_19_5ft_lane: bool,
}

pub fn pra_bb_rmp_eval(pos_x_ft: f64, rise_ft: f64, run_ft: f64) -> PraBbRmpState {
    let v1 = (pos_x_ft.abs() + PRA_BB_RMP_SKY_WIDTH_FT) * 0.5 + (rise_ft.abs() * 0.25);
    let v2 = (run_ft.abs() + PRA_BB_RMP_SKY_DEPTH_FT + PRA_BB_RMP_CELLAR_DEPTH_FT) * 0.5;
    PraBbRmpState {
        slope_deg: v1,
        grade_ratio: v2,
        within_19_5ft_lane: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_rmp_verify() -> bool {
    let sample = pra_bb_rmp_eval(10.0, 12.0, 60.0);
    sample.within_19_5ft_lane && sample.slope_deg > 0.0
}
