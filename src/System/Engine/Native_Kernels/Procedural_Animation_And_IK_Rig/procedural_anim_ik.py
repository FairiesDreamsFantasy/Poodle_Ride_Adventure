# SPDX-License-Identifier: GPL-3.0-or-later
"""Analytical 2-bone Law-of-Cosines IK, Anninne-Amelia 45-deg tail stance, & gait phases."""

from __future__ import annotations

import math
from dataclasses import dataclass

ANNINNE_TAIL_STANCE_DEG = 45.0


@dataclass(frozen=True)
class TwoBoneIkResult:
    upper_angle_rad: float
    lower_angle_rad: float
    joint_x: float
    joint_y: float
    end_x: float
    end_y: float
    clamped: bool


def solve_two_bone(
    root_x: float, root_y: float, target_x: float, target_y: float,
    len_upper: float, len_lower: float, bend_dir: int = 1,
) -> TwoBoneIkResult:
    dx, dy = target_x - root_x, target_y - root_y
    raw = math.hypot(dx, dy)
    min_r = abs(len_upper - len_lower) + 1e-5
    max_r = (len_upper + len_lower) - 1e-5
    dist = max(min_r, min(max_r, raw))
    clamped = abs(dist - raw) > 1e-9

    base = math.atan2(dy, dx) if raw > 1e-9 else -0.5 * math.pi
    cos_a = max(-1.0, min(1.0, (len_upper * len_upper + dist * dist - len_lower * len_lower) / (2.0 * len_upper * dist)))
    cos_b = max(-1.0, min(1.0, (len_upper * len_upper + len_lower * len_lower - dist * dist) / (2.0 * len_upper * len_lower)))
    alpha, beta = math.acos(cos_a), math.acos(cos_b)
    sign = 1.0 if bend_dir >= 0 else -1.0
    upper = base + sign * alpha
    lower = upper - sign * (math.pi - beta)
    jx = root_x + len_upper * math.cos(upper)
    jy = root_y + len_upper * math.sin(upper)
    ex = jx + len_lower * math.cos(lower)
    ey = jy + len_lower * math.sin(lower)
    return TwoBoneIkResult(upper, lower, jx, jy, ex, ey, clamped)


def tail_angle_deg(poodle_id: int, phase_01: float, excitement_01: float) -> float:
    exc = max(0.0, min(1.0, excitement_01))
    if poodle_id == 2:
        return ANNINNE_TAIL_STANCE_DEG + 3.5 * exc * math.sin(2.0 * math.pi * phase_01)
    return 52.0 + (6.0 + 8.0 * exc) * math.sin(2.0 * math.pi * phase_01)
