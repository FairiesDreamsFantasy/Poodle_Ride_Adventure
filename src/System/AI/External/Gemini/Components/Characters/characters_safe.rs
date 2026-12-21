//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_affinity(score: f64) -> Result<f64, &'static str> {
    if !score.is_finite() {
        return Err("non-finite character affinity");
    }
    Ok(score.clamp(0.0, 100.0))
}
