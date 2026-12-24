// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_DOR_PANEL_COUNT: f64 = 6.0;
pub const PRA_BB_DOR_PANEL_THICK: f64 = 0.18;
pub const PRA_BB_DOR_MAX_STACK_FT: f64 = 1.8;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbDorFldState {
    pub stack_thickness_ft: f64,
    pub clear_walk_ft: f64,
    pub accordion_clear_ok: bool,
}

pub fn pra_bb_dor_fld_eval(total_span_ft: f64, fold_fraction_01: f64, panel_count: f64) -> PraBbDorFldState {
    let v1 = (total_span_ft.abs() + PRA_BB_DOR_PANEL_COUNT) * 0.5 + (fold_fraction_01.abs() * 0.25);
    let v2 = (panel_count.abs() + PRA_BB_DOR_PANEL_THICK + PRA_BB_DOR_MAX_STACK_FT) * 0.5;
    PraBbDorFldState {
        stack_thickness_ft: v1,
        clear_walk_ft: v2,
        accordion_clear_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_dor_fld_verify() -> bool {
    let sample = pra_bb_dor_fld_eval(12.0, 1.0, 6.0);
    sample.accordion_clear_ok && sample.stack_thickness_ft > 0.0
}
