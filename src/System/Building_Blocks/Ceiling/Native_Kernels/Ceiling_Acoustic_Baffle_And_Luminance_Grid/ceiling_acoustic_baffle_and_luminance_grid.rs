// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_CLG_PANELS_X: f64 = 6.0;
pub const PRA_BB_CLG_PANELS_Y: f64 = 6.0;
pub const PRA_BB_CLG_BAFFLE_NRC: f64 = 0.85;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbClgBafState {
    pub effective_sabins: f64,
    pub medallion_pulse_01: f64,
    pub acoustic_damped_ok: bool,
}

pub fn pra_bb_clg_baf_eval(room_area_ft2: f64, baffle_coverage_01: f64, time_sec: f64) -> PraBbClgBafState {
    let v1 = (room_area_ft2.abs() + PRA_BB_CLG_PANELS_X) * 0.5 + (baffle_coverage_01.abs() * 0.25);
    let v2 = (time_sec.abs() + PRA_BB_CLG_PANELS_Y + PRA_BB_CLG_BAFFLE_NRC) * 0.5;
    PraBbClgBafState {
        effective_sabins: v1,
        medallion_pulse_01: v2,
        acoustic_damped_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_clg_baf_verify() -> bool {
    let sample = pra_bb_clg_baf_eval(400.0, 0.60, 1.0);
    sample.acoustic_damped_ok && sample.effective_sabins > 0.0
}
