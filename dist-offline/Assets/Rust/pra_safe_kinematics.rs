//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_60fps_delta_ms(raw_delta_ms: f64) -> Result<f64, &'static str> {
    if !raw_delta_ms.is_finite() {
        return Err("non-finite 60fps delta");
    }
    Ok(raw_delta_ms.clamp(1.0, 50.0))
}

pub fn normalize_bearing_deg(deg: f64) -> Result<f64, &'static str> {
    if !deg.is_finite() {
        return Err("non-finite heading angle");
    }
    let m = deg % 360.0;
    Ok(if m < 0.0 { m + 360.0 } else { m })
}
