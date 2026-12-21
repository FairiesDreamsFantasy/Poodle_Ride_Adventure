# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def world_progression_norm(world_num: int, level_num: int) -> float:
    return round(math.hypot(float(max(1, world_num)), float(max(1, level_num))), 4)
