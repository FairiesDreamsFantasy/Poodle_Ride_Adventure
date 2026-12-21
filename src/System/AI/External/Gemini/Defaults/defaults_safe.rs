//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_temperature(temp: f64) -> Result<f64, &'static str> {
    if !temp.is_finite() {
        return Err("non-finite model temperature");
    }
    Ok(temp.clamp(0.0, 2.0))
}
