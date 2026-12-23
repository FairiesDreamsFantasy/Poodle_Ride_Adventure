# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
from typing import Tuple

SELF_LIT_BRIGHTNESS: float = 1.0


class LightingMode(IntEnum):
    DAY = 0
    EVENING = 1
    NIGHT = 2
    DARK_ROOM = 3


class RenderStage(IntEnum):
    WORLD_BASE = 0
    AMBIENT_SHADING = 1
    SELF_LIT_ACTORS = 2


@dataclass(frozen=True)
class RgbGain:
    r: float = 1.0
    g: float = 1.0
    b: float = 1.0


@dataclass(frozen=True)
class CompositorPassPlan:
    stage_order: Tuple[RenderStage, RenderStage, RenderStage]
    world_ambient_alpha: float
    character_brightness: float
    character_ambient_tint: float
    world_tint: RgbGain
    blue_light_filter: RgbGain
    pixel_block_size: int
    scanline_alpha: float
    night_wellness_active: bool


def is_wellness_hour(hour_24: int) -> bool:
    h = hour_24 % 24
    return h >= 16 or h <= 3


def blue_light_gains(hour_24: int, wellness_enabled: bool = True) -> RgbGain:
    if wellness_enabled and is_wellness_hour(hour_24):
        return RgbGain(1.0, 0.92, 0.74)
    return RgbGain(1.0, 1.0, 1.0)


def build_plan(
    mode: LightingMode,
    hour_24: int,
    wellness_enabled: bool = True,
    retro_mode: bool = False,
    dpr: float = 1.0,
) -> CompositorPassPlan:
    table = {
        LightingMode.DAY: (0.0, RgbGain(1.0, 1.0, 1.0)),
        LightingMode.EVENING: (0.24, RgbGain(1.00, 0.86, 0.74)),
        LightingMode.NIGHT: (0.56, RgbGain(0.62, 0.68, 0.84)),
        LightingMode.DARK_ROOM: (0.72, RgbGain(0.55, 0.56, 0.64)),
    }
    alpha, tint = table.get(mode, table[LightingMode.DAY])
    safe_dpr = dpr if dpr >= 1.0 else 1.0
    blk = max(2, int(round(2.0 * safe_dpr))) if retro_mode else 1
    scan = 0.09 if retro_mode else 0.0
    return CompositorPassPlan(
        stage_order=(RenderStage.WORLD_BASE, RenderStage.AMBIENT_SHADING, RenderStage.SELF_LIT_ACTORS),
        world_ambient_alpha=alpha,
        character_brightness=SELF_LIT_BRIGHTNESS,
        character_ambient_tint=0.0,
        world_tint=tint,
        blue_light_filter=blue_light_gains(hour_24, wellness_enabled),
        pixel_block_size=blk,
        scanline_alpha=scan,
        night_wellness_active=wellness_enabled and is_wellness_hour(hour_24),
    )


def verify_self_lit_invariant(plan: CompositorPassPlan) -> bool:
    return (
        plan.stage_order == (RenderStage.WORLD_BASE, RenderStage.AMBIENT_SHADING, RenderStage.SELF_LIT_ACTORS)
        and abs(plan.character_brightness - SELF_LIT_BRIGHTNESS) <= 1e-6
        and abs(plan.character_ambient_tint) <= 1e-6
    )


def apply_gain(rgb: Tuple[float, float, float], gain: RgbGain) -> Tuple[float, float, float]:
    return (
        max(0.0, min(1.0, rgb[0] * gain.r)),
        max(0.0, min(1.0, rgb[1] * gain.g)),
        max(0.0, min(1.0, rgb[2] * gain.b)),
    )
