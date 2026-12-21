//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_frame_dt_sec(dt_sec: f64) -> Result<f64, &'static str> {
    if !dt_sec.is_finite() || dt_sec < 0.0 {
        return Err("invalid negative or non-finite frame dt");
    }
    Ok(dt_sec.min(0.25))
}
