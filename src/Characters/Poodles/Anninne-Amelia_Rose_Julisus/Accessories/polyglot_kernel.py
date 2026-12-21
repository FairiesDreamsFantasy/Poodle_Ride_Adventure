# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math

TARGET_FPS: float = 60.0
FRAME_BUDGET_MS: float = 1000.0 / TARGET_FPS


def step_60fps_characters_poodles_anninne_amelia_rose_julisus_accessories(raw_delta_ms: float, gain: float = 1.0) -> float:
    clamped = max(1.0, min(50.0, float(raw_delta_ms)))
    return round((clamped / FRAME_BUDGET_MS) * float(gain), 6)


def l2_magnitude_characters_poodles_anninne_amelia_rose_julisus_accessories(x: float, y: float) -> float:
    return math.hypot(float(x), float(y))
