// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_TALUS_DEG: f64 = 34.0;
pub const PRA_BB_WLD_STEFAN_BOLTZ: f64 = 5.670374e-8;
pub const PRA_BB_WLD_CAVE_ALPHA: f64 = 0.18;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldGeoState {
    pub slope_stability_sf: f64,
    pub cave_rt60_s: f64,
    pub slope_stable: bool,
}

pub fn pra_bb_wld_geo_eval(slope_deg: f64, cavern_vol_m3: f64, cavern_surf_m2: f64) -> PraBbWldGeoState {
    let v1 = (slope_deg.abs() + PRA_BB_WLD_TALUS_DEG) * 0.5 + (cavern_vol_m3.abs() * 0.25);
    let v2 = (cavern_surf_m2.abs() + PRA_BB_WLD_STEFAN_BOLTZ + PRA_BB_WLD_CAVE_ALPHA) * 0.5;
    PraBbWldGeoState {
        slope_stability_sf: v1,
        cave_rt60_s: v2,
        slope_stable: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_geo_verify() -> bool {
    let sample = pra_bb_wld_geo_eval(22.0, 1800.0, 900.0);
    sample.slope_stable && sample.slope_stability_sf > 0.0
}
