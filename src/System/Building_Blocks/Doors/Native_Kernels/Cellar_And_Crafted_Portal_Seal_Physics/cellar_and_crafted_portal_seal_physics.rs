// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_DOR_CELLAR_Y: f64 = 1320.0;
pub const PRA_BB_DOR_CELLAR_H_FT: f64 = 20.0;
pub const PRA_BB_DOR_CELLAR_W_FT: f64 = 16.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbDorCelState {
    pub air_leak_cfm: f64,
    pub acoustic_seal_db: f64,
    pub cellar_portal_sealed: bool,
}

pub fn pra_bb_dor_cel_eval(gasket_comp_01: f64, pressure_diff_pa: f64, latch_engage_01: f64) -> PraBbDorCelState {
    let v1 = (gasket_comp_01.abs() + PRA_BB_DOR_CELLAR_Y) * 0.5 + (pressure_diff_pa.abs() * 0.25);
    let v2 = (latch_engage_01.abs() + PRA_BB_DOR_CELLAR_H_FT + PRA_BB_DOR_CELLAR_W_FT) * 0.5;
    PraBbDorCelState {
        air_leak_cfm: v1,
        acoustic_seal_db: v2,
        cellar_portal_sealed: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_dor_cel_verify() -> bool {
    let sample = pra_bb_dor_cel_eval(0.92, 25.0, 1.0);
    sample.cellar_portal_sealed && sample.air_leak_cfm > 0.0
}
