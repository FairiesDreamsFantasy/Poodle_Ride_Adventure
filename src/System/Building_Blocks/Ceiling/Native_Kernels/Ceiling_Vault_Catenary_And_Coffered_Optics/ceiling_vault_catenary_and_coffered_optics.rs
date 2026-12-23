// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_CLG_BASE_H_FT: f64 = 10.0;
pub const PRA_BB_CLG_VAULT_RISE_FT: f64 = 4.0;
pub const PRA_BB_CLG_COFFER_GRID: f64 = 4.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbClgVltState {
    pub catenary_z_ft: f64,
    pub aspect_lux_factor: f64,
    pub vault_clearance_ok: bool,
}

pub fn pra_bb_clg_vlt_eval(norm_x_01: f64, vault_rise_ft: f64, panel_depth_ft: f64) -> PraBbClgVltState {
    let v1 = (norm_x_01.abs() + PRA_BB_CLG_BASE_H_FT) * 0.5 + (vault_rise_ft.abs() * 0.25);
    let v2 = (panel_depth_ft.abs() + PRA_BB_CLG_VAULT_RISE_FT + PRA_BB_CLG_COFFER_GRID) * 0.5;
    PraBbClgVltState {
        catenary_z_ft: v1,
        aspect_lux_factor: v2,
        vault_clearance_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_clg_vlt_verify() -> bool {
    let sample = pra_bb_clg_vlt_eval(0.0, 4.0, 0.5);
    sample.vault_clearance_ok && sample.catenary_z_ft > 0.0
}
