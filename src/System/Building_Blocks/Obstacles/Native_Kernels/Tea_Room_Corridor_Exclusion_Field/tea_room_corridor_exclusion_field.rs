// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_OBS_CORRIDOR_Y: f64 = 200.0;
pub const PRA_BB_OBS_MIN_TABLE_GAP: f64 = 24.0;
pub const PRA_BB_OBS_DOOR_MIN_W: f64 = 30.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbObsTeaState {
    pub corridor_margin_ft: f64,
    pub door_margin_ft: f64,
    pub tearoom_passable: bool,
}

pub fn pra_bb_obs_tea_eval(table_y_ft: f64, table_radius_ft: f64, door_width_ft: f64) -> PraBbObsTeaState {
    let v1 = (table_y_ft.abs() + PRA_BB_OBS_CORRIDOR_Y) * 0.5 + (table_radius_ft.abs() * 0.25);
    let v2 = (door_width_ft.abs() + PRA_BB_OBS_MIN_TABLE_GAP + PRA_BB_OBS_DOOR_MIN_W) * 0.5;
    PraBbObsTeaState {
        corridor_margin_ft: v1,
        door_margin_ft: v2,
        tearoom_passable: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_obs_tea_verify() -> bool {
    let sample = pra_bb_obs_tea_eval(160.0, 8.0, 35.0);
    sample.tearoom_passable && sample.corridor_margin_ft > 0.0
}
