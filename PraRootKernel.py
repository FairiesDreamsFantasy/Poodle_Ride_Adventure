# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

TARGET_FPS: float = 60.0
FRAME_BUDGET_MS: float = 1000.0 / TARGET_FPS


def root_normalize_60fps(raw_delta_ms: float) -> float:
    clamped = max(1.0, min(50.0, float(raw_delta_ms)))
    return round(clamped / FRAME_BUDGET_MS, 6)
