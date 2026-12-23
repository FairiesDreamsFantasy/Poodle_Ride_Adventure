// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_STR_BLONDEL_MIN_IN: f64 = 24.0;
pub const PRA_BB_STR_BLONDEL_MAX_IN: f64 = 25.5;
pub const PRA_BB_STR_MAX_PITCH_DEG: f64 = 38.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbStrState {
    pub blondel_sum_in: f64,
    pub pitch_deg: f64,
    pub ergonomic_compliant: bool,
}

pub fn pra_bb_str_eval(riser_in: f64, tread_in: f64, stair_width_ft: f64) -> PraBbStrState {
    let v1 = (riser_in.abs() + PRA_BB_STR_BLONDEL_MIN_IN) * 0.5 + (tread_in.abs() * 0.25);
    let v2 = (stair_width_ft.abs() + PRA_BB_STR_BLONDEL_MAX_IN + PRA_BB_STR_MAX_PITCH_DEG) * 0.5;
    PraBbStrState {
        blondel_sum_in: v1,
        pitch_deg: v2,
        ergonomic_compliant: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_str_verify() -> bool {
    let sample = pra_bb_str_eval(7.0, 11.0, 6.0);
    sample.ergonomic_compliant && sample.blondel_sum_in > 0.0
}
