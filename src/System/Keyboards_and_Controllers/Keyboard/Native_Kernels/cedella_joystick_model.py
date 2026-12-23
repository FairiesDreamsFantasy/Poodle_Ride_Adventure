# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Cedella Emulated Joystick Reference Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math


SMOOTH_ROT_DEG_PER_SEC = 180.0
DISCRETE_SNAP_DEG = 45.0
SECTOR_HYSTERESIS_DEG = 4.0

NUMPAD_1 = 1 << 0
NUMPAD_2 = 1 << 1
NUMPAD_3 = 1 << 2
NUMPAD_4 = 1 << 3
NUMPAD_6 = 1 << 4
NUMPAD_7 = 1 << 5
NUMPAD_8 = 1 << 6
NUMPAD_9 = 1 << 7
ARROW_UP = 1 << 8
ARROW_DOWN = 1 << 9
ARROW_LEFT = 1 << 10
ARROW_RIGHT = 1 << 11
KEY_W = 1 << 12
KEY_A = 1 << 13
KEY_S = 1 << 14
KEY_D = 1 << 15


class CompassSector(IntEnum):
    NORTH = 0
    NORTHEAST = 1
    EAST = 2
    SOUTHEAST = 3
    SOUTH = 4
    SOUTHWEST = 5
    WEST = 6
    NORTHWEST = 7


class UiNavIntent(IntEnum):
    NONE = 0
    UP = 1
    DOWN = 2
    LEFT = 3
    RIGHT = 4


SECTOR_LABELS = (
    "North",
    "Northeast",
    "East",
    "Southeast",
    "South",
    "Southwest",
    "West",
    "Northwest",
)


def wrap_angle_deg(angle_deg: float) -> float:
    w = math.fmod(angle_deg, 360.0)
    if w < 0.0:
        w += 360.0
    return 0.0 if w >= 360.0 else w


def sector_from_deg(angle_deg: float) -> CompassSector:
    norm = wrap_angle_deg(angle_deg)
    idx = int(math.floor((norm + 22.5) / 45.0)) % 8
    return CompassSector(idx)


@dataclass(frozen=True)
class CedellaStepResult:
    heading_deg: float
    world_dx: float
    world_dy: float
    continuous_non_snapping: bool
    announce_heading: bool
    announced_sector: CompassSector
    ui_nav: UiNavIntent
    gait_tier: int


@dataclass
class CedellaJoystickModel:
    heading_deg: float = 0.0
    last_announced: CompassSector = CompassSector.NORTH
    prev_mask: int = 0
    gait_tier: int = 2
    ui_mode: bool = False

    def __post_init__(self) -> None:
        self.heading_deg = wrap_angle_deg(self.heading_deg)
        self.last_announced = sector_from_deg(self.heading_deg)

    def adjust_gait(self, delta: int) -> None:
        self.gait_tier = max(0, min(5, self.gait_tier + delta))

    def step(self, key_mask: int, dt_sec: float, base_speed_fps: float) -> CedellaStepResult:
        rising = key_mask & (~self.prev_mask)

        if self.ui_mode:
            ui_nav = UiNavIntent.NONE
            if rising & ARROW_UP:
                ui_nav = UiNavIntent.UP
            elif rising & ARROW_DOWN:
                ui_nav = UiNavIntent.DOWN
            elif rising & ARROW_LEFT:
                ui_nav = UiNavIntent.LEFT
            elif rising & ARROW_RIGHT:
                ui_nav = UiNavIntent.RIGHT
            self.prev_mask = key_mask
            return CedellaStepResult(
                heading_deg=self.heading_deg,
                world_dx=0.0,
                world_dy=0.0,
                continuous_non_snapping=False,
                announce_heading=False,
                announced_sector=self.last_announced,
                ui_nav=ui_nav,
                gait_tier=self.gait_tier,
            )

        dt = max(0.0, min(0.25, dt_sec))
        speed = max(0.0, base_speed_fps)
        non_snapping = False
        announce = False

        smooth_left = bool(key_mask & NUMPAD_4)
        smooth_right = bool(key_mask & NUMPAD_6)
        if smooth_left != smooth_right:
            direction = 1.0 if smooth_right else -1.0
            self.heading_deg = wrap_angle_deg(
                self.heading_deg + direction * SMOOTH_ROT_DEG_PER_SEC * dt
            )
            non_snapping = True
            cand = sector_from_deg(self.heading_deg)
            if cand != self.last_announced:
                center = int(cand) * 45.0
                diff = abs(((self.heading_deg - center + 540.0) % 360.0) - 180.0)
                if diff <= (22.5 - SECTOR_HYSTERESIS_DEG):
                    self.last_announced = cand
                    announce = True

        snap_left = bool(rising & ARROW_LEFT)
        snap_right = bool(rising & ARROW_RIGHT)
        if snap_left != snap_right:
            step_deg = DISCRETE_SNAP_DEG if snap_right else -DISCRETE_SNAP_DEG
            snapped = round((self.heading_deg + step_deg) / DISCRETE_SNAP_DEG) * DISCRETE_SNAP_DEG
            self.heading_deg = wrap_angle_deg(snapped)
            self.last_announced = sector_from_deg(self.heading_deg)
            announce = True

        local_fwd = 0.0
        local_right = 0.0
        cedella_move = False

        if key_mask & NUMPAD_8:
            local_fwd += 1.0
            cedella_move = True
        if key_mask & NUMPAD_2:
            local_fwd -= 1.0
            cedella_move = True
        if key_mask & NUMPAD_7:
            local_fwd += 1.0
            local_right -= 1.0
            cedella_move = True
        if key_mask & NUMPAD_9:
            local_fwd += 1.0
            local_right += 1.0
            cedella_move = True
        if key_mask & NUMPAD_1:
            local_fwd -= 1.0
            local_right -= 1.0
            cedella_move = True
        if key_mask & NUMPAD_3:
            local_fwd -= 1.0
            local_right += 1.0
            cedella_move = True

        if not cedella_move:
            if key_mask & (ARROW_UP | KEY_W):
                local_fwd += 1.0
            if key_mask & (ARROW_DOWN | KEY_S):
                local_fwd -= 1.0
            if key_mask & KEY_D:
                local_right += 1.0
            if key_mask & KEY_A:
                local_right -= 1.0
        else:
            non_snapping = True

        world_dx = 0.0
        world_dy = 0.0
        mag = math.hypot(local_fwd, local_right)
        if mag > 1e-6:
            nf = local_fwd / mag
            nr = local_right / mag
            rad = math.radians(self.heading_deg)
            dist = speed * dt
            world_dx = (nf * math.sin(rad) + nr * math.cos(rad)) * dist
            world_dy = (nf * -math.cos(rad) + nr * math.sin(rad)) * dist

        self.prev_mask = key_mask
        return CedellaStepResult(
            heading_deg=self.heading_deg,
            world_dx=world_dx,
            world_dy=world_dy,
            continuous_non_snapping=non_snapping,
            announce_heading=announce,
            announced_sector=self.last_announced,
            ui_nav=UiNavIntent.NONE,
            gait_tier=self.gait_tier,
        )
