//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn checked_add_i32(a: i32, b: i32) -> Result<i32, &'static str> {
    a.checked_add(b).ok_or("i32 integer overflow prevented")
}

pub fn checked_finite_clamp(value: f64, min: f64, max: f64) -> Result<f64, &'static str> {
    if !value.is_finite() {
        return Err("non-finite numeric value rejected");
    }
    Ok(if value < min {
        min
    } else if value > max {
        max
    } else {
        value
    })
}
