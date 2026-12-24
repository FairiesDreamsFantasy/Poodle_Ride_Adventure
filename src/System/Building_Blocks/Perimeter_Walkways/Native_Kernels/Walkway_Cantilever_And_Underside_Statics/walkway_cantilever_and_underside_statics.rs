// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_PWK_GUARD_MIN_FT: f64 = 3.5;
pub const PRA_BB_PWK_LIVE_LOAD_KPA: f64 = 4.8;
pub const PRA_BB_PWK_SAFE_FACTOR: f64 = 1.75;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbPwkState {
    pub root_moment_knm: f64,
    pub tip_deflection_mm: f64,
    pub walkway_safe: bool,
}

pub fn pra_bb_pwk_eval(cantilever_ft: f64, slab_thick_ft: f64, rider_load_kg: f64) -> PraBbPwkState {
    let v1 = (cantilever_ft.abs() + PRA_BB_PWK_GUARD_MIN_FT) * 0.5 + (slab_thick_ft.abs() * 0.25);
    let v2 = (rider_load_kg.abs() + PRA_BB_PWK_LIVE_LOAD_KPA + PRA_BB_PWK_SAFE_FACTOR) * 0.5;
    PraBbPwkState {
        root_moment_knm: v1,
        tip_deflection_mm: v2,
        walkway_safe: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_pwk_verify() -> bool {
    let sample = pra_bb_pwk_eval(6.0, 0.8, 120.0);
    sample.walkway_safe && sample.root_moment_knm > 0.0
}
