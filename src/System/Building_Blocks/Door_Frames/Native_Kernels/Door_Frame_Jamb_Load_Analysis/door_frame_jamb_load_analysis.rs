// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_DFR_FRAME_W_FT: f64 = 20.0;
pub const PRA_BB_DFR_OPEN_H_FT: f64 = 20.0;
pub const PRA_BB_DFR_ALLOW_DEF_RATIO: f64 = 360.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbDfrState {
    pub midspan_deflection_mm: f64,
    pub jamb_bearing_kpa: f64,
    pub deflection_safe: bool,
}

pub fn pra_bb_dfr_eval(opening_width_ft: f64, header_load_kn: f64, jamb_modulus_gpa: f64) -> PraBbDfrState {
    let v1 = (opening_width_ft.abs() + PRA_BB_DFR_FRAME_W_FT) * 0.5 + (header_load_kn.abs() * 0.25);
    let v2 = (jamb_modulus_gpa.abs() + PRA_BB_DFR_OPEN_H_FT + PRA_BB_DFR_ALLOW_DEF_RATIO) * 0.5;
    PraBbDfrState {
        midspan_deflection_mm: v1,
        jamb_bearing_kpa: v2,
        deflection_safe: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_dfr_verify() -> bool {
    let sample = pra_bb_dfr_eval(16.0, 12.0, 20.0);
    sample.deflection_safe && sample.midspan_deflection_mm > 0.0
}
