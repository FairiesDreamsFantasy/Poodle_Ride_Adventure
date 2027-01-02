# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from typing import Sequence


def normalize_60fps_step(delta_ms: float, target_fps: float = 60.0) -> float:
    clamped = max(1.0, min(50.0, float(delta_ms)))
    budget_ms = 1000.0 / max(30.0, float(target_fps))
    return clamped / budget_ms


def vector_l2_norm(values: Sequence[float]) -> float:
    return math.sqrt(sum(v * v for v in values))
