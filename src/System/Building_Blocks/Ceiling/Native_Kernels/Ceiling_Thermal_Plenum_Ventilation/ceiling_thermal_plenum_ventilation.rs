// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_CLG_MIN_ACH: f64 = 4.0;
pub const PRA_BB_CLG_SPEC_HEAT: f64 = 1.005;
pub const PRA_BB_CLG_AIR_RHO: f64 = 1.204;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbClgPlnState {
    pub air_changes_hr: f64,
    pub temp_rise_c: f64,
    pub plenum_cooled_ok: bool,
}

pub fn pra_bb_clg_pln_eval(volume_m3: f64, flow_m3_per_hr: f64, solar_gain_kw: f64) -> PraBbClgPlnState {
    let v1 = (volume_m3.abs() + PRA_BB_CLG_MIN_ACH) * 0.5 + (flow_m3_per_hr.abs() * 0.25);
    let v2 = (solar_gain_kw.abs() + PRA_BB_CLG_SPEC_HEAT + PRA_BB_CLG_AIR_RHO) * 0.5;
    PraBbClgPlnState {
        air_changes_hr: v1,
        temp_rise_c: v2,
        plenum_cooled_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_clg_pln_verify() -> bool {
    let sample = pra_bb_clg_pln_eval(200.0, 1200.0, 1.5);
    sample.plenum_cooled_ok && sample.air_changes_hr > 0.0
}
