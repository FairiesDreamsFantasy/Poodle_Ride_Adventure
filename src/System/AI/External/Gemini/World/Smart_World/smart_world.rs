//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn verify_sector_link(from_idx: usize, to_idx: usize, total: usize) -> Result<(), &'static str> {
    if from_idx >= total || to_idx >= total || from_idx == to_idx {
        return Err("invalid sector portal edge");
    }
    if to_idx == 0 && from_idx == 0 {
        return Err("self-loop disallowed");
    }
    Ok(())
}
