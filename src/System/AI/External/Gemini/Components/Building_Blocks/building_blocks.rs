//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn snap_block_grid(coord_feet: f64, step_feet: i32) -> Result<i32, &'static str> {
    if !coord_feet.is_finite() {
        return Err("non-finite coordinate for grid snap");
    }
    let step = if step_feet < 1 { 1 } else { step_feet };
    let rounded = (coord_feet / (step as f64)).round() as i32;
    Ok(rounded.saturating_mul(step))
}
