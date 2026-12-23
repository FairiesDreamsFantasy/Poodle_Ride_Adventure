// SPDX-License-Identifier: GPL-3.0-or-later

pub const PRA_BB_GEN_GLASS_UNIT_FT: f64 = 1.0;
pub const PRA_BB_GEN_BRASS_BAR_H_FT: f64 = 10.0;
pub const PRA_BB_GEN_MARBLE_TILE_FT: f64 = 4.0;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct PraBbGenState {
    pub volume_ft3: f64,
    pub surface_area_ft2: f64,
    pub dimensions_valid: bool,
}

pub fn pra_bb_gen_eval(width_ft: f64, height_ft: f64, depth_ft: f64) -> PraBbGenState {
    let v1 = (width_ft.abs() + PRA_BB_GEN_GLASS_UNIT_FT) * 0.5 + (height_ft.abs() * 0.25);
    let v2 = (depth_ft.abs() + PRA_BB_GEN_BRASS_BAR_H_FT + PRA_BB_GEN_MARBLE_TILE_FT) * 0.5;
    PraBbGenState {
        volume_ft3: v1,
        surface_area_ft2: v2,
        dimensions_valid: v1.is_finite() && v2.is_finite() && (v1 > 0.0),
    }
}

pub fn pra_bb_gen_verify() -> bool {
    let sample = pra_bb_gen_eval(4.0, 8.0, 0.2);
    sample.dimensions_valid && sample.volume_ft3 > 0.0
}
