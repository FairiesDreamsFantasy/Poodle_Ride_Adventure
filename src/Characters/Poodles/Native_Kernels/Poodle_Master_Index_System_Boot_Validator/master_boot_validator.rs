// SPDX-License-Identifier: GPL-3.0-or-later
pub const BOOT_START_LEVEL: u32 = 0;
pub const NIGHT_START_HOUR: u32 = 16;
pub const NIGHT_END_HOUR: u32 = 3;

#[derive(Copy, Clone, Debug)]
pub struct BootProbe {
    pub logical_cpu_count: u32,
    pub browser_ram_mb: u32,
    pub starting_level_id: u32,
    pub local_hour_24: u32,
    pub hud_bottom_px: f64,
    pub canvas_top_px: f64,
    pub bios_virtualization_enabled: bool,
    pub disambiguation_zero_fallback: bool,
}

#[derive(Copy, Clone, Debug)]
pub struct BootVerdict {
    pub boot_ready: bool,
    pub night_mode_wellness_active: bool,
    pub hud_above_canvas_valid: bool,
    pub starting_level_valid: bool,
    pub allocated_arena_pages_64k: u32,
    pub error_code: u32,
}

pub fn is_night_wellness_hour(hour_24: u32) -> bool {
    let h = hour_24 % 24;
    h >= NIGHT_START_HOUR || h <= NIGHT_END_HOUR
}

pub fn validate_boot(p: &BootProbe) -> BootVerdict {
    let night = is_night_wellness_hour(p.local_hour_24);
    let hud_ok = p.hud_bottom_px <= p.canvas_top_px + 1e-9;
    let lvl_ok = p.starting_level_id == BOOT_START_LEVEL;
    let pages = p.browser_ram_mb.clamp(256, 4096);
    let mut err = 0u32;
    if p.logical_cpu_count < 1 || !p.bios_virtualization_enabled { err |= 1 << 0; }
    if !hud_ok { err |= 1 << 1; }
    if !lvl_ok { err |= 1 << 2; }
    if !p.disambiguation_zero_fallback { err |= 1 << 3; }
    BootVerdict {
        boot_ready: err == 0,
        night_mode_wellness_active: night,
        hud_above_canvas_valid: hud_ok,
        starting_level_valid: lvl_ok,
        allocated_arena_pages_64k: pages,
        error_code: err,
    }
}
