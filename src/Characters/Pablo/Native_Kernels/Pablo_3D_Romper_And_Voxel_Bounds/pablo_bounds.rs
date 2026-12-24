// SPDX-License-Identifier: GPL-3.0-or-later

pub const BODY_HEIGHT_FT: f64 = 4.0;
pub const HAT_CENTER_Y_FT: f64 = 4.2;
pub const HAT_HEIGHT_FT: f64 = 0.5;
pub const HAT_BRIM_RADIUS_FT: f64 = 1.2;
pub const SKIN_COLOR_RGB: u32 = 0x8D5524;

#[derive(Clone, Copy, Debug)]
pub struct PabloBoundsReport {
    pub total_height_ft: f64,
    pub max_brim_diameter_ft: f64,
    pub total_volume_ft3: f64,
    pub center_of_mass_y_ft: f64,
    pub fits_under_lintel: bool,
}

pub fn compute_bounds(uniform_scale: f64, lintel_height_ft: f64) -> PabloBoundsReport {
    let s = uniform_scale.max(0.1);
    let total_h = (HAT_CENTER_Y_FT + HAT_HEIGHT_FT * 0.5) * s;
    let brim_d = (HAT_BRIM_RADIUS_FT * 2.0) * s;

    let r1 = 0.8 * s;
    let r2 = 1.2 * s;
    let hh = 0.5 * s;
    let hat_v = (std::f64::consts::PI * hh / 3.0) * (r1 * r1 + r1 * r2 + r2 * r2);
    let body_v = (4.0 + 1.05 * 2.0 * 1.05 + 1.1 * 1.0 * 1.1) * s * s * s;

    PabloBoundsReport {
        total_height_ft: total_h,
        max_brim_diameter_ft: brim_d,
        total_volume_ft3: body_v + hat_v,
        center_of_mass_y_ft: 1.98 * s,
        fits_under_lintel: total_h <= lintel_height_ft,
    }
}

pub fn verify_constants() -> bool {
    (BODY_HEIGHT_FT - 4.0).abs() <= 1e-9
        && (HAT_BRIM_RADIUS_FT - 1.2).abs() <= 1e-9
        && SKIN_COLOR_RGB == 0x8D5524
}
