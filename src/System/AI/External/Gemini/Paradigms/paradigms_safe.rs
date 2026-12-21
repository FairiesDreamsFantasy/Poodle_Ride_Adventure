//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn ram_utilization_percent(used_bytes: usize, budget_bytes: usize) -> Result<f64, &'static str> {
    if budget_bytes == 0 || used_bytes > budget_bytes {
        return Err("RAM budget exceeded or zero");
    }
    Ok((used_bytes as f64 / budget_bytes as f64) * 100.0)
}
