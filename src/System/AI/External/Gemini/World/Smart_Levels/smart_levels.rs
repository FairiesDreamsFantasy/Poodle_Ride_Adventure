//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_obstacle_spacing(spacing_feet: f64) -> Result<f64, &'static str> {
    if !spacing_feet.is_finite() {
        return Err("non-finite obstacle spacing");
    }
    Ok(spacing_feet.clamp(40.0, 2000.0))
}
