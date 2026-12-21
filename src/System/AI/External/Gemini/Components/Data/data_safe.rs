//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn verify_payload_budget(byte_len: usize, max_bytes: usize) -> Result<usize, &'static str> {
    if byte_len > max_bytes {
        return Err("data payload exceeds budget");
    }
    Ok(byte_len)
}
