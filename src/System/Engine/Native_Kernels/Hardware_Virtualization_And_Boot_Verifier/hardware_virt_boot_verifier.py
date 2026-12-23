# SPDX-License-Identifier: GPL-3.0-or-later
"""Scientific boot verifier, iPadOS Jetsam RAM guard, and Zero-Fallback character auditor."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

BARK_MODERN_BOW = 1
BARK_CLASSIC_A = 2
BARK_BABYLONIAN_NOISE = 9

NOSE_WARM_DRY = 1
NOSE_COLD_WET = 2


@dataclass(frozen=True)
class DisambiguationRecord:
    character_id: int
    default_bark_route: int
    nose_standard: int
    gallop_period_ms: int
    petting_gain: float
    uses_crafted_jump: bool
    head_stability_locked: bool


def disambiguate_character(character_id: int) -> Optional[DisambiguationRecord]:
    if character_id in (1, 2, 3):
        return DisambiguationRecord(character_id, BARK_MODERN_BOW, NOSE_WARM_DRY, 400, 1.040, True, True)
    if character_id == 4:
        return DisambiguationRecord(4, BARK_MODERN_BOW, NOSE_WARM_DRY, 300, 1.050, True, True)
    if character_id == 5:
        return DisambiguationRecord(5, BARK_CLASSIC_A, NOSE_WARM_DRY, 400, 1.040, True, True)
    if character_id in (90, 91):
        return DisambiguationRecord(character_id, BARK_BABYLONIAN_NOISE, NOSE_COLD_WET, 0, 0.0, False, False)
    return None


def estimate_canvas_ram_mb(width_px: float, height_px: float, dpr: float, buffers: int = 2) -> float:
    if width_px <= 0.0 or height_px <= 0.0 or dpr <= 0.0 or buffers <= 0:
        return 0.0
    return (width_px * dpr * height_px * dpr * 4.0 * buffers) / (1024.0 * 1024.0)
