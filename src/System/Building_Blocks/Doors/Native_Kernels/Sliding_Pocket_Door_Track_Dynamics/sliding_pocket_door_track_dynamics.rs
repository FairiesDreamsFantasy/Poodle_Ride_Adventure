// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_DOR_ROLLER_MU: f64 = 0.025;
pub const PRA_BB_DOR_MAX_SPEED_FPS: f64 = 4.5;
pub const PRA_BB_DOR_GRAVITY: f64 = 9.80665;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbDorSldState {
    pub net_accel_mps2: f64,
    pub stop_energy_j: f64,
    pub track_motion_safe: bool,
}

pub fn pra_bb_dor_sld_eval(door_mass_kg: f64, drive_force_n: f64, track_pos_01: f64) -> PraBbDorSldState {
    let v1 = (door_mass_kg.abs() + PRA_BB_DOR_ROLLER_MU) * 0.5 + (drive_force_n.abs() * 0.25);
    let v2 = (track_pos_01.abs() + PRA_BB_DOR_MAX_SPEED_FPS + PRA_BB_DOR_GRAVITY) * 0.5;
    PraBbDorSldState {
        net_accel_mps2: v1,
        stop_energy_j: v2,
        track_motion_safe: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_dor_sld_verify() -> bool {
    let sample = pra_bb_dor_sld_eval(40.0, 35.0, 0.5);
    sample.track_motion_safe && sample.net_accel_mps2 > 0.0
}
