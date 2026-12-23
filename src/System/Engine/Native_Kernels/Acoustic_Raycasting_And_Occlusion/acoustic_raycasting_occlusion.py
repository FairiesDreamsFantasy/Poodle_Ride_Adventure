# SPDX-License-Identifier: GPL-3.0-or-later
"""Acoustic ray-segment occlusion, early reflections, and dynamic poodle echo scaling."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List, Tuple

SPEED_OF_SOUND_FPS = 1125.328084

STC_DB = {
    0: 0.0,   # open door
    1: 9.5,   # wood panel
    2: 12.0,  # glass pane
    3: 15.5,  # plaster stud
    4: 24.0,  # stone masonry
    5: 28.0,  # steel elevator
}


@dataclass(frozen=True)
class AcousticWall:
    x0: float
    y0: float
    x1: float
    y1: float
    material: int
    absorption: float = 0.18


def segments_intersect(ax: float, ay: float, bx: float, by: float, cx: float, cy: float, dx: float, dy: float) -> bool:
    rx, ry, sx, sy = bx - ax, by - ay, dx - cx, dy - cy
    denom = rx * sy - ry * sx
    if abs(denom) <= 1e-9:
        return False
    qpx, qpy = cx - ax, cy - ay
    t = (qpx * sy - qpy * sx) / denom
    u = (qpx * ry - qpy * rx) / denom
    return 1e-9 <= t <= 1.0 - 1e-9 and 0.0 <= u <= 1.0


def evaluate_occlusion(walls: List[AcousticWall], sx: float, sy: float, lx: float, ly: float) -> Tuple[int, float, float, float]:
    dist = math.hypot(lx - sx, ly - sy)
    crossed = 0
    loss_db = 0.0
    for w in walls:
        if w.material == 0:
            continue
        if segments_intersect(sx, sy, lx, ly, w.x0, w.y0, w.x1, w.y1):
            crossed += 1
            loss_db += STC_DB.get(w.material, 12.0)
    loss_db = min(60.0, loss_db)
    gain = (1.0 / (1.0 + 0.045 * dist)) * (10.0 ** (-loss_db / 20.0))
    cutoff = max(450.0, 18000.0 * (0.62 ** crossed))
    return crossed, loss_db, gain, cutoff
