# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass

BOOT_START_LEVEL = 0
NIGHT_START_HOUR = 16
NIGHT_END_HOUR = 3


@dataclass(frozen=True)
class BootProbe:
    logical_cpu_count: int
    browser_ram_mb: int
    starting_level_id: int
    local_hour_24: int
    hud_bottom_px: float
    canvas_top_px: float
    bios_virtualization_enabled: bool
    disambiguation_zero_fallback: bool


@dataclass(frozen=True)
class BootVerdict:
    boot_ready: bool
    night_mode_wellness_active: bool
    hud_above_canvas_valid: bool
    starting_level_valid: bool
    allocated_arena_pages_64k: int
    error_code: int


def is_night_wellness_hour(hour_24: int) -> bool:
    h = hour_24 % 24
    return h >= NIGHT_START_HOUR or h <= NIGHT_END_HOUR


def validate_boot(p: BootProbe) -> BootVerdict:
    night = is_night_wellness_hour(p.local_hour_24)
    hud_ok = p.hud_bottom_px <= p.canvas_top_px + 1e-9
    lvl_ok = p.starting_level_id == BOOT_START_LEVEL
    pages = max(256, min(4096, p.browser_ram_mb))
    err = 0
    if p.logical_cpu_count < 1 or not p.bios_virtualization_enabled:
        err |= 1 << 0
    if not hud_ok:
        err |= 1 << 1
    if not lvl_ok:
        err |= 1 << 2
    if not p.disambiguation_zero_fallback:
        err |= 1 << 3
    return BootVerdict(err == 0, night, hud_ok, lvl_ok, pages, err)
