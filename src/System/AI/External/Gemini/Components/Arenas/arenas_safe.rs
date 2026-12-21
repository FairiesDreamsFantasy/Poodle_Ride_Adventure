//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn validate_tile_feet(tile_feet: f64) -> Result<f64, &'static str> {
    if !tile_feet.is_finite() {
        return Err("non-finite tile size");
    }
    Ok(tile_feet.clamp(2.0, 200.0))
}
