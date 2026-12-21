//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_pickup_radius(radius_feet: f64) -> Result<f64, &'static str> {
    if !radius_feet.is_finite() {
        return Err("non-finite pickup radius");
    }
    Ok(radius_feet.clamp(2.0, 100.0))
}
