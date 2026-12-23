// SPDX-License-Identifier: GPL-3.0-or-later

pub const MAX_LEAN_RAD: f64 = 0.6632251157578452;
pub const COLLAR_STIFFNESS: f64 = 185.0;
pub const COLLAR_DAMPING: f64 = 24.5;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CraftedPoodle {
    Abigay = 1,
    AnninneAmelia = 2,
    Dymond = 3,
    Abigail = 4,
}

#[derive(Debug, Clone, Copy)]
pub struct CouplerSolution {
    pub poodle_id: CraftedPoodle,
    pub poodle_y_offset: f64,
    pub rider_lean_y_offset: f64,
    pub head_y_offset: f64,
    pub cervical_pitch_comp_rad: f64,
    pub collar_tension_n: f64,
}

pub fn solve_head_coupler(
    poodle: CraftedPoodle,
    poodle_y_offset: f64,
    rider_lean_angle_rad: f64,
    rider_mass_kg: f64,
    gallop_accel_mps2: f64,
) -> CouplerSolution {
    let theta = rider_lean_angle_rad.clamp(0.0, MAX_LEAN_RAD);
    let mass = rider_mass_kg.max(12.0);
    let rider_drop = -0.48 * (1.0 - theta.cos()) * (1.0 + 0.002 * mass);
    let grip_ext = theta / MAX_LEAN_RAD;
    let tension = (COLLAR_STIFFNESS * (0.12 * grip_ext)
        + COLLAR_DAMPING * (0.05 * theta.sin())
        + 14.0 * gallop_accel_mps2.abs() * theta.sin())
    .max(0.0);

    CouplerSolution {
        poodle_id: poodle,
        poodle_y_offset,
        rider_lean_y_offset: poodle_y_offset + rider_drop,
        head_y_offset: poodle_y_offset,
        cervical_pitch_comp_rad: -theta * 0.65,
        collar_tension_n: tension,
    }
}
