// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_OBS_HEDGE_STEP1_FT: f64 = 328.0;
pub const PRA_BB_OBS_CAVE_STEP_FT: f64 = 2624.0;
pub const PRA_BB_OBS_BEEP_NEAR_FT: f64 = 100.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbObsLatState {
    pub dist_to_obs_ft: f64,
    pub beep_interval_ms: f64,
    pub in_alert_zone: bool,
}

pub fn pra_bb_obs_lat_eval(current_dist_ft: f64, next_obs_dist_ft: f64, course_len_ft: f64) -> PraBbObsLatState {
    let v1 = (current_dist_ft.abs() + PRA_BB_OBS_HEDGE_STEP1_FT) * 0.5 + (next_obs_dist_ft.abs() * 0.25);
    let v2 = (course_len_ft.abs() + PRA_BB_OBS_CAVE_STEP_FT + PRA_BB_OBS_BEEP_NEAR_FT) * 0.5;
    PraBbObsLatState {
        dist_to_obs_ft: v1,
        beep_interval_ms: v2,
        in_alert_zone: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_obs_lat_verify() -> bool {
    let sample = pra_bb_obs_lat_eval(520.0, 600.0, 5000.0);
    sample.in_alert_zone && sample.dist_to_obs_ft > 0.0
}
