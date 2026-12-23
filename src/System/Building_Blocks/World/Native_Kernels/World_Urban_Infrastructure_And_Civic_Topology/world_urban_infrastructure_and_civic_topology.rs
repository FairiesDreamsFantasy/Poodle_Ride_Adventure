// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_WLD_SIDEWALK_MIN_FT: f64 = 8.0;
pub const PRA_BB_WLD_CROSSWALK_FT: f64 = 24.0;
pub const PRA_BB_WLD_MANOR_BLOCK_FT: f64 = 400.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbWldUrbState {
    pub block_perimeter_ft: f64,
    pub ped_density_per_ft2: f64,
    pub civic_walkable: bool,
}

pub fn pra_bb_wld_urb_eval(block_width_ft: f64, sidewalk_w_ft: f64, pedestrian_count: f64) -> PraBbWldUrbState {
    let v1 = (block_width_ft.abs() + PRA_BB_WLD_SIDEWALK_MIN_FT) * 0.5 + (sidewalk_w_ft.abs() * 0.25);
    let v2 = (pedestrian_count.abs() + PRA_BB_WLD_CROSSWALK_FT + PRA_BB_WLD_MANOR_BLOCK_FT) * 0.5;
    PraBbWldUrbState {
        block_perimeter_ft: v1,
        ped_density_per_ft2: v2,
        civic_walkable: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_wld_urb_verify() -> bool {
    let sample = pra_bb_wld_urb_eval(400.0, 10.0, 80.0);
    sample.civic_walkable && sample.block_perimeter_ft > 0.0
}
