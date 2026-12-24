// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_OBS_SPAWN_DEFAULT: f64 = 0.0;
pub const PRA_BB_OBS_FORGIVING_RANGE_FT: f64 = 10.0;
pub const PRA_BB_OBS_TEAROOM_Y_FT: f64 = 200.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbObsClrState {
    pub dist_delta_ft: f64,
    pub clearance_margin_ft: f64,
    pub path_collision_free: bool,
}

pub fn pra_bb_obs_clr_eval(player_dist_ft: f64, obstacle_dist_ft: f64, is_jumping_01: f64) -> PraBbObsClrState {
    let v1 = (player_dist_ft.abs() + PRA_BB_OBS_SPAWN_DEFAULT) * 0.5 + (obstacle_dist_ft.abs() * 0.25);
    let v2 = (is_jumping_01.abs() + PRA_BB_OBS_FORGIVING_RANGE_FT + PRA_BB_OBS_TEAROOM_Y_FT) * 0.5;
    PraBbObsClrState {
        dist_delta_ft: v1,
        clearance_margin_ft: v2,
        path_collision_free: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_obs_clr_verify() -> bool {
    let sample = pra_bb_obs_clr_eval(100.0, 105.0, 1.0);
    sample.path_collision_free && sample.dist_delta_ft > 0.0
}
