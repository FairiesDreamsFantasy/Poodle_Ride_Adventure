//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_normalized_luminance(lum: f64) -> Result<f64, &'static str> {
    if !lum.is_finite() {
        return Err("non-finite visual luminance");
    }
    Ok(lum.clamp(0.0, 1.0))
}
