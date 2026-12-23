# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

ROT_DEG_PER_SEC = 180.0
OCTANT_DEG = 45.0


class CompassOctant(IntEnum):
    N = 0
    NE = 1
    E = 2
    SE = 3
    S = 4
    SW = 5
    W = 6
    NW = 7


@dataclass(frozen=True)
class CedellaStepResult:
    next_x: float
    next_y: float
    next_heading_deg: float
    octant_crossed: bool
    new_octant: CompassOctant
    bypassed_grid_snap: bool


def wrap_deg(deg: float) -> float:
    return deg % 360.0


def octant_of(deg: float) -> CompassOctant:
    return CompassOctant(int(math.floor(wrap_deg(deg + 22.5) / OCTANT_DEG)) & 7)


class CedellaJoystick:
    def __init__(self, x: float = 0.0, y: float = 0.0, heading_deg: float = 0.0) -> None:
        self.pos_x = x
        self.pos_y = y
        self.heading_deg = wrap_deg(heading_deg)
        self.last_announced_octant = octant_of(self.heading_deg)

    def step_numpad(self, digits_mask: int, speed_ups: float, dt_s: float) -> CedellaStepResult:
        if dt_s <= 0.0:
            return CedellaStepResult(
                self.pos_x, self.pos_y, self.heading_deg, False, octant_of(self.heading_deg), True
            )
        dt = min(0.1, dt_s)
        rot = (-1.0 if (digits_mask & (1 << 4)) else 0.0) + (1.0 if (digits_mask & (1 << 6)) else 0.0)
        self.heading_deg = wrap_deg(self.heading_deg + rot * ROT_DEG_PER_SEC * dt)
        octant = octant_of(self.heading_deg)
        crossed = octant != self.last_announced_octant
        self.last_announced_octant = octant

        fwd = (1.0 if (digits_mask & (1 << 8)) else 0.0) - (1.0 if (digits_mask & (1 << 2)) else 0.0)
        strafe = 0.0
        d = math.sqrt(0.5)
        if digits_mask & (1 << 7):
            fwd += d
            strafe -= d
        if digits_mask & (1 << 9):
            fwd += d
            strafe += d
        if digits_mask & (1 << 1):
            fwd -= d
            strafe -= d
        if digits_mask & (1 << 3):
            fwd -= d
            strafe += d
        mag = math.hypot(fwd, strafe)
        if mag > 1.0:
            fwd /= mag
            strafe /= mag
        rad = math.radians(self.heading_deg)
        self.pos_x += (fwd * math.sin(rad) + strafe * math.cos(rad)) * speed_ups * dt
        self.pos_y += (fwd * math.cos(rad) - strafe * math.sin(rad)) * speed_ups * dt
        return CedellaStepResult(self.pos_x, self.pos_y, self.heading_deg, crossed, octant, True)
