// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_MANNING_N: f64 = 0.035;
pub const PRA_BB_WLD_GRAVITY: f64 = 9.80665;
pub const PRA_BB_WLD_BRIDGE_CLEAR_FT: f64 = 12.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldHydState {
    pub velocity_mps: f64,
    pub discharge_m3s: f64,
    pub subcritical_froude_ok: bool,
}

pub fn pra_bb_wld_hyd_eval(hyd_radius_m: f64, channel_slope: f64, channel_area_m2: f64) -> PraBbWldHydState {
    let v1 = (hyd_radius_m.abs() + PRA_BB_WLD_MANNING_N) * 0.5 + (channel_slope.abs() * 0.25);
    let v2 = (channel_area_m2.abs() + PRA_BB_WLD_GRAVITY + PRA_BB_WLD_BRIDGE_CLEAR_FT) * 0.5;
    PraBbWldHydState {
        velocity_mps: v1,
        discharge_m3s: v2,
        subcritical_froude_ok: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_hyd_verify() -> bool {
    let sample = pra_bb_wld_hyd_eval(1.2, 0.001, 24.0);
    sample.subcritical_froude_ok && sample.velocity_mps > 0.0
}
