//! SPDX-License-Identifier: GPL-3.0-or-later
#![no_std]

pub fn enforce_ai_world_start(world_num: i32, level_num: i32) -> Result<(i32, i32), &'static str> {
    if world_num < 1 || level_num < 1 {
        return Err("AI-Generated world must start at World 1, Level 1 or higher");
    }
    Ok((world_num, level_num))
}
