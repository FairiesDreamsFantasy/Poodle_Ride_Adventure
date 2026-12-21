# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def level_difficulty_curve(level_index: int, obstacle_count: int, length_feet: float) -> float:
    density = obstacle_count / max(1.0, length_feet / 200.0)
    return round(math.hypot(level_index * 0.25, density), 4)
