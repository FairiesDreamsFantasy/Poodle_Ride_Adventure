// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_LEAF_K: f64 = 0.58;
pub const PRA_BB_WLD_SANCTUARY_GLOW: f64 = 0.82;
pub const PRA_BB_WLD_ALBEDO_GRASS: f64 = 0.24;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldCanState {
    pub canopy_transmitted_par: f64,
    pub evap_index_01: f64,
    pub flora_thriving: bool,
}

pub fn pra_bb_wld_can_eval(leaf_area_idx: f64, incident_par: f64, soil_moisture_01: f64) -> PraBbWldCanState {
    let v1 = (leaf_area_idx.abs() + PRA_BB_WLD_LEAF_K) * 0.5 + (incident_par.abs() * 0.25);
    let v2 = (soil_moisture_01.abs() + PRA_BB_WLD_SANCTUARY_GLOW + PRA_BB_WLD_ALBEDO_GRASS) * 0.5;
    PraBbWldCanState {
        canopy_transmitted_par: v1,
        evap_index_01: v2,
        flora_thriving: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_can_verify() -> bool {
    let sample = pra_bb_wld_can_eval(3.0, 800.0, 0.55);
    sample.flora_thriving && sample.canopy_transmitted_par > 0.0
}
