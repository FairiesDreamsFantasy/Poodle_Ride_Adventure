// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_FLR_PAW_Z: f64 = 1.48e6;
pub const PRA_BB_FLR_CERAMIC_MU: f64 = 0.42;
pub const PRA_BB_FLR_CARPET_ALPHA: f64 = 0.55;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbFlrState {
    pub transmission_t: f64,
    pub slip_margin: f64,
    pub footing_stable: bool,
}

pub fn pra_bb_flr_eval(density_kg_m3: f64, wavespeed_mps: f64, surface_mu: f64) -> PraBbFlrState {
    let v1 = (density_kg_m3.abs() + PRA_BB_FLR_PAW_Z) * 0.5 + (wavespeed_mps.abs() * 0.25);
    let v2 = (surface_mu.abs() + PRA_BB_FLR_CERAMIC_MU + PRA_BB_FLR_CARPET_ALPHA) * 0.5;
    PraBbFlrState {
        transmission_t: v1,
        slip_margin: v2,
        footing_stable: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_flr_verify() -> bool {
    let sample = pra_bb_flr_eval(2400.0, 5100.0, 0.60);
    sample.footing_stable && sample.transmission_t > 0.0
}
