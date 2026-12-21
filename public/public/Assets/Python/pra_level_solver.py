# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations


def compute_world1_zone_bounds(length_feet: float, start_zone_feet: float = 30.0, goal_zone_feet: float = 30.0) -> tuple[float, float, float]:
    length = max(120.0, float(length_feet))
    start_max = min(length * 0.25, float(start_zone_feet))
    goal_min = max(start_max + 20.0, length - float(goal_zone_feet))
    return (start_max, goal_min, length)
