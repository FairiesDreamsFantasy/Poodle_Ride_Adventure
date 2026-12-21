//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub const ROOT_TARGET_FPS: f64 = 60.0;
pub const ROOT_BUDGET_MS: f64 = 1000.0 / ROOT_TARGET_FPS;

pub fn root_step_60fps(raw_delta_ms: f64) -> Result<f64, &'static str> {
    if !raw_delta_ms.is_finite() {
        return Err("non-finite frame delta");
    }
    Ok(raw_delta_ms.clamp(1.0, 50.0) / ROOT_BUDGET_MS)
}
