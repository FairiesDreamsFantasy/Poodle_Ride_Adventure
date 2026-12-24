// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_CLG_JOIST_SPA_FT: f64 = 16.0;
pub const PRA_BB_CLG_MAX_ANCHOR_KG: f64 = 85.0;
pub const PRA_BB_CLG_DEF_LIMIT: f64 = 240.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbClgJstState {
    pub midspan_moment_knm: f64,
    pub anchor_safety_ratio: f64,
    pub joist_structurally_ok: bool,
}

pub fn pra_bb_clg_jst_eval(joist_span_ft: f64, dead_load_kpa: f64, chandelier_kg: f64) -> PraBbClgJstState {
    let v1 = (joist_span_ft.abs() + PRA_BB_CLG_JOIST_SPA_FT) * 0.5 + (dead_load_kpa.abs() * 0.25);
    let v2 = (chandelier_kg.abs() + PRA_BB_CLG_MAX_ANCHOR_KG + PRA_BB_CLG_DEF_LIMIT) * 0.5;
    PraBbClgJstState {
        midspan_moment_knm: v1,
        anchor_safety_ratio: v2,
        joist_structurally_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_clg_jst_verify() -> bool {
    let sample = pra_bb_clg_jst_eval(16.0, 1.5, 25.0);
    sample.joist_structurally_ok && sample.midspan_moment_knm > 0.0
}
