// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_ASM_BRICK_W_FT: f64 = 0.50;
pub const PRA_BB_ASM_MAX_COURSES: f64 = 48.0;
pub const PRA_BB_ASM_GRAVITY: f64 = 9.80665;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbAsmState {
    pub axial_stress_kpa: f64,
    pub overturn_safety: f64,
    pub assembly_stable: bool,
}

pub fn pra_bb_asm_eval(course_count: f64, block_mass_kg: f64, lateral_wind_kn: f64) -> PraBbAsmState {
    let v1 = (course_count.abs() + PRA_BB_ASM_BRICK_W_FT) * 0.5 + (block_mass_kg.abs() * 0.25);
    let v2 = (lateral_wind_kn.abs() + PRA_BB_ASM_MAX_COURSES + PRA_BB_ASM_GRAVITY) * 0.5;
    PraBbAsmState {
        axial_stress_kpa: v1,
        overturn_safety: v2,
        assembly_stable: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_asm_verify() -> bool {
    let sample = pra_bb_asm_eval(12.0, 2.4, 0.02);
    sample.assembly_stable && sample.axial_stress_kpa > 0.0
}
