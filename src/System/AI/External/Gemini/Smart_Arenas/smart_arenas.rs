//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub struct SectorBounds {
    pub sector_index: usize,
    pub width_feet: f64,
    pub length_feet: f64,
    pub allow_south_portal: bool,
}

pub fn validate_sector_bounds(index: usize, width: f64, length: f64) -> Result<SectorBounds, &'static str> {
    if !width.is_finite() || !length.is_finite() {
        return Err("non-finite sector dimensions");
    }
    Ok(SectorBounds {
        sector_index: index,
        width_feet: width.clamp(80.0, 12000.0),
        length_feet: length.clamp(80.0, 12000.0),
        allow_south_portal: index > 0,
    })
}
