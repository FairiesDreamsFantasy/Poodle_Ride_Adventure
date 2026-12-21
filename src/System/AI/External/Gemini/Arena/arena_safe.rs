//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_blueprint_scale(scale: f64) -> Result<f64, &'static str> {
    if !scale.is_finite() {
        return Err("non-finite blueprint scale");
    }
    Ok(scale.clamp(0.25, 16.0))
}
