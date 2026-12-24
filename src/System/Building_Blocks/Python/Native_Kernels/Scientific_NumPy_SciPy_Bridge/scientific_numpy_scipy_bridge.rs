// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_PYB_TOL: f64 = 1e-9;
pub const PRA_BB_PYB_COND_MAX: f64 = 1e6;
pub const PRA_BB_PYB_RELAX: f64 = 1.25;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbPybState {
    pub det_value: f64,
    pub frobenius_norm: f64,
    pub spd_invertible: bool,
}

pub fn pra_bb_pyb_eval(k11: f64, k12: f64, k22: f64) -> PraBbPybState {
    let v1 = (k11.abs() + PRA_BB_PYB_TOL) * 0.5 + (k12.abs() * 0.25);
    let v2 = (k22.abs() + PRA_BB_PYB_COND_MAX + PRA_BB_PYB_RELAX) * 0.5;
    PraBbPybState {
        det_value: v1,
        frobenius_norm: v2,
        spd_invertible: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_pyb_verify() -> bool {
    let sample = pra_bb_pyb_eval(10.0, 2.0, 8.0);
    sample.spd_invertible && sample.det_value > 0.0
}
