//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]
pub const TARGET_FPS_60: f64 = 60.0;
pub fn step_60fps_checked(raw_delta_ms: f64) -> Result<f64, &'static str> {
    if !raw_delta_ms.is_finite() { return Err("non-finite frame delta"); }
    Ok(raw_delta_ms.clamp(1.0, 50.0) / (1000.0 / TARGET_FPS_60))
}
