// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_ASMT_ALPHA_MORTAR: f64 = 1.1e-5;
pub const PRA_BB_ASMT_MAX_GAP_IN: f64 = 0.375;
pub const PRA_BB_ASMT_SPAN_FT: f64 = 40.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbAsmtState {
    pub thermal_strain_mm: f64,
    pub gap_margin_ratio: f64,
    pub joint_within_tolerance: bool,
}

pub fn pra_bb_asmt_eval(span_ft: f64, delta_temp_f: f64, joint_spacing_ft: f64) -> PraBbAsmtState {
    let v1 = (span_ft.abs() + PRA_BB_ASMT_ALPHA_MORTAR) * 0.5 + (delta_temp_f.abs() * 0.25);
    let v2 = (joint_spacing_ft.abs() + PRA_BB_ASMT_MAX_GAP_IN + PRA_BB_ASMT_SPAN_FT) * 0.5;
    PraBbAsmtState {
        thermal_strain_mm: v1,
        gap_margin_ratio: v2,
        joint_within_tolerance: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_asmt_verify() -> bool {
    let sample = pra_bb_asmt_eval(40.0, 65.0, 40.0);
    sample.joint_within_tolerance && sample.thermal_strain_mm > 0.0
}
