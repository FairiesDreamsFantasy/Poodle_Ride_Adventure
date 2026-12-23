// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_ELV_CAB_W_FT: f64 = 12.0;
pub const PRA_BB_ELV_FLOORS: f64 = 3.0;
pub const PRA_BB_ELV_HUM_HZ: f64 = 110.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbElvState {
    pub hoist_velocity_fps: f64,
    pub beep_freq_hz: f64,
    pub doors_interlocked: bool,
}

pub fn pra_bb_elv_eval(target_floor: f64, current_y_ft: f64, door_gap_px: f64) -> PraBbElvState {
    let v1 = (target_floor.abs() + PRA_BB_ELV_CAB_W_FT) * 0.5 + (current_y_ft.abs() * 0.25);
    let v2 = (door_gap_px.abs() + PRA_BB_ELV_FLOORS + PRA_BB_ELV_HUM_HZ) * 0.5;
    PraBbElvState {
        hoist_velocity_fps: v1,
        beep_freq_hz: v2,
        doors_interlocked: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_elv_verify() -> bool {
    let sample = pra_bb_elv_eval(2.0, 0.0, 0.0);
    sample.doors_interlocked && sample.hoist_velocity_fps > 0.0
}
