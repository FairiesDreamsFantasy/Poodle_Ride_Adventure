// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WAL_MASS_COEFF: f64 = 14.5;
pub const PRA_BB_WAL_REF_OFFSET: f64 = 47.2;
pub const PRA_BB_WAL_FOAM_BONUS_DB: f64 = 6.5;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWalState {
    pub stl_db: f64,
    pub echo_reduction_db: f64,
    pub barrier_effective: bool,
}

pub fn pra_bb_wal_eval(surface_mass_kg_m2: f64, freq_hz: f64, foam_depth_ft: f64) -> PraBbWalState {
    let v1 = (surface_mass_kg_m2.abs() + PRA_BB_WAL_MASS_COEFF) * 0.5 + (freq_hz.abs() * 0.25);
    let v2 = (foam_depth_ft.abs() + PRA_BB_WAL_REF_OFFSET + PRA_BB_WAL_FOAM_BONUS_DB) * 0.5;
    PraBbWalState {
        stl_db: v1,
        echo_reduction_db: v2,
        barrier_effective: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wal_verify() -> bool {
    let sample = pra_bb_wal_eval(45.0, 1000.0, 0.3);
    sample.barrier_effective && sample.stl_db > 0.0
}
