//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn clamp_audio_gain(gain: f64) -> Result<f64, &'static str> {
    if !gain.is_finite() {
        return Err("non-finite audio gain");
    }
    Ok(gain.clamp(0.0, 1.5))
}
