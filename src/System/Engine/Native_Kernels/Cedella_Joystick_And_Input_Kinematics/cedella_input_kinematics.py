# SPDX-License-Identifier: GPL-3.0-or-later
"""Cedella emulated joystick (180 deg/s), discrete arrow keys, UI gate, and gamepad A resolver."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Tuple

SMOOTH_ROT_DEG_PER_SEC = 180.0
DISCRETE_SNAP_DEG = 45.0
SECTOR_NAMES = ("North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest")

CTX_GAMEPLAY = 0
CTX_STORYBOOK_UI = 1
CTX_INVENTORY_UI = 2
CTX_MODAL_UI = 3


def wrap_deg(deg: float) -> float:
    return deg % 360.0


def sector_from_deg(deg: float) -> int:
    return int(math.floor((wrap_deg(deg) + 22.5) / 45.0)) % 8


def apply_radial_deadzone(raw_x: float, raw_y: float, deadzone: float = 0.15) -> Tuple[float, float]:
    dz = deadzone if 0.0 < deadzone < 0.95 else 0.15
    mag = math.hypot(raw_x, raw_y)
    if mag <= dz:
        return 0.0, 0.0
    clamped = min(1.0, mag)
    scaled = (clamped - dz) / (1.0 - dz)
    return (raw_x / mag) * scaled, (raw_y / mag) * scaled


@dataclass
class CedellaController:
    heading_deg: float = 0.0
    last_sector: int = 0
    keyboard_connected: bool = False
    gamepad_connected: bool = False
    context: int = CTX_GAMEPLAY

    def __post_init__(self) -> None:
        self.heading_deg = wrap_deg(self.heading_deg)
        self.last_sector = sector_from_deg(self.heading_deg)

    @property
    def touch_deck_visible(self) -> bool:
        return not (self.keyboard_connected or self.gamepad_connected)

    def step_rotation(self, num4_left: bool, num6_right: bool, arrow_left: bool, arrow_right: bool, dt_sec: float) -> Tuple[float, bool, int]:
        if self.context != CTX_GAMEPLAY:
            return self.heading_deg, False, self.last_sector
        rot_dir = (1.0 if num6_right else 0.0) - (1.0 if num4_left else 0.0)
        if rot_dir != 0.0:
            self.heading_deg = wrap_deg(self.heading_deg + rot_dir * SMOOTH_ROT_DEG_PER_SEC * dt_sec)
        if arrow_left:
            snapped = round(self.heading_deg / DISCRETE_SNAP_DEG) * DISCRETE_SNAP_DEG
            self.heading_deg = wrap_deg(snapped - DISCRETE_SNAP_DEG)
        if arrow_right:
            snapped = round(self.heading_deg / DISCRETE_SNAP_DEG) * DISCRETE_SNAP_DEG
            self.heading_deg = wrap_deg(snapped + DISCRETE_SNAP_DEG)
        new_sector = sector_from_deg(self.heading_deg)
        changed = new_sector != self.last_sector
        self.last_sector = new_sector
        return self.heading_deg, changed, new_sector
