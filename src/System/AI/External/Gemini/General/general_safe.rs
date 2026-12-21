//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn bounded_retry_delay_ms(attempt: u32) -> Result<u32, &'static str> {
    if attempt > 16 {
        return Err("retry attempts exceeded ceiling");
    }
    let delay = 250u32.saturating_mul(1u32 << attempt.min(6));
    Ok(delay.min(16_000))
}
