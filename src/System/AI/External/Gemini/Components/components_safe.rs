//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn verify_subsystem_count(count: usize) -> Result<usize, &'static str> {
    if count == 0 || count > 64 {
        return Err("subsystem count out of bounds");
    }
    Ok(count)
}
