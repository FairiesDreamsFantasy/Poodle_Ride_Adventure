// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_BRK_LEN_FT: f64 = 0.50;
pub const PRA_BB_BRK_H_FT: f64 = 0.20;
pub const PRA_BB_BRK_LAP_RATIO: f64 = 0.50;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbBrkState {
    pub brick_count_est: f64,
    pub bond_interlock_idx: f64,
    pub course_aligned: bool,
}

pub fn pra_bb_brk_eval(wall_span_ft: f64, wall_height_ft: f64, mortar_thickness_ft: f64) -> PraBbBrkState {
    let v1 = (wall_span_ft.abs() + PRA_BB_BRK_LEN_FT) * 0.5 + (wall_height_ft.abs() * 0.25);
    let v2 = (mortar_thickness_ft.abs() + PRA_BB_BRK_H_FT + PRA_BB_BRK_LAP_RATIO) * 0.5;
    PraBbBrkState {
        brick_count_est: v1,
        bond_interlock_idx: v2,
        course_aligned: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_brk_verify() -> bool {
    let sample = pra_bb_brk_eval(20.0, 10.0, 0.025);
    sample.course_aligned && sample.brick_count_est > 0.0
}
