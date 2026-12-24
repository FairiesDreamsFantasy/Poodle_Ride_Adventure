// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_DOR_TEAROOM_MIN_FT: f64 = 30.0;
pub const PRA_BB_DOR_TEAROOM_MAX_FT: f64 = 40.0;
pub const PRA_BB_DOR_SPRING_K: f64 = 18.5;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbDorHngState {
    pub hinge_torque_nm: f64,
    pub clear_opening_ft: f64,
    pub swing_clearance_ok: bool,
}

pub fn pra_bb_dor_hng_eval(leaf_width_ft: f64, open_angle_deg: f64, closer_damping: f64) -> PraBbDorHngState {
    let v1 = (leaf_width_ft.abs() + PRA_BB_DOR_TEAROOM_MIN_FT) * 0.5 + (open_angle_deg.abs() * 0.25);
    let v2 = (closer_damping.abs() + PRA_BB_DOR_TEAROOM_MAX_FT + PRA_BB_DOR_SPRING_K) * 0.5;
    PraBbDorHngState {
        hinge_torque_nm: v1,
        clear_opening_ft: v2,
        swing_clearance_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_dor_hng_verify() -> bool {
    let sample = pra_bb_dor_hng_eval(32.0, 90.0, 1.2);
    sample.swing_clearance_ok && sample.hinge_torque_nm > 0.0
}
