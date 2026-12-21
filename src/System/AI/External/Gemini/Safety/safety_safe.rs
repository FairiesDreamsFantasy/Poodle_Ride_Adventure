//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn verify_prompt_bounds(len: usize, max_len: usize) -> Result<usize, &'static str> {
    if len > max_len {
        return Err("prompt exceeds Zion Safeguard hardware limit");
    }
    Ok(len)
}
