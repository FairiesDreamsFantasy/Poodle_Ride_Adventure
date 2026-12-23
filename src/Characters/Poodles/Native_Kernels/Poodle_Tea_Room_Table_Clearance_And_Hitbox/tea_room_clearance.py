# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

DOOR_MIN_FT = 30.0
DOOR_MAX_FT = 40.0
CORRIDOR_Y_FT = 200.0
CORRIDOR_HALF_FT = 18.0


class TeaDoor(IntEnum):
    NONE = 0
    EAST = 1
    SOUTH = 2


@dataclass(frozen=True)
class TeaTable:
    center_x_ft: float
    center_y_ft: float
    half_w_ft: float
    half_h_ft: float


@dataclass(frozen=True)
class TeaDoorway:
    door: TeaDoor
    min_x_ft: float
    max_x_ft: float
    min_y_ft: float
    max_y_ft: float
    threshold_span_ft: float


def circle_aabb_clearance(px: float, py: float, radius: float, t: TeaTable) -> float:
    cx = max(t.center_x_ft - t.half_w_ft, min(px, t.center_x_ft + t.half_w_ft))
    cy = max(t.center_y_ft - t.half_h_ft, min(py, t.center_y_ft + t.half_h_ft))
    return math.hypot(px - cx, py - cy) - max(0.5, radius)


def table_respects_corridor(t: TeaTable, poodle_radius_ft: float = 4.0) -> bool:
    return circle_aabb_clearance(t.center_x_ft, CORRIDOR_Y_FT, max(1.0, poodle_radius_ft), t) >= 0.5 * CORRIDOR_HALF_FT


def doorway_valid(d: TeaDoorway) -> bool:
    return (
        d.door != TeaDoor.NONE
        and DOOR_MIN_FT <= d.threshold_span_ft <= DOOR_MAX_FT
        and d.max_x_ft > d.min_x_ft
        and d.max_y_ft > d.min_y_ft
    )


def check_door_trigger(px: float, py: float, radius: float, east: TeaDoorway, south: TeaDoorway) -> TeaDoor:
    r = max(0.0, radius)
    if doorway_valid(east) and east.min_x_ft <= px + r and px - r <= east.max_x_ft and east.min_y_ft <= py + r and py - r <= east.max_y_ft:
        return TeaDoor.EAST
    if doorway_valid(south) and south.min_x_ft <= px + r and px - r <= south.max_x_ft and south.min_y_ft <= py + r and py - r <= south.max_y_ft:
        return TeaDoor.SOUTH
    return TeaDoor.NONE
