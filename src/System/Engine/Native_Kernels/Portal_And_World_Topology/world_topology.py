# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (Python 3)."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Optional

STARTING_LEVEL = 0
SKY_RAMP_WIDTH_FT = 19.5
STORYBOOK_NIGHT_START_HOUR = 16
STORYBOOK_NIGHT_END_HOUR = 3
DYMOND_DAISY_ID = 2


class WorldArea(IntEnum):
    RASTA_MANOR_FOYER = 0
    PORTER_MANOR_FOYER = 1
    TEA_ROOM = 2
    DISHWASHER_ROOM = 3
    RUGGED_PLAY_FIELD = 4
    SIMULATED_GARDEN = 5
    WANDAS_WARP_HOUSE = 6
    STORYBOOK_DECISION_ZONE = 7
    STORYBOOK_COURSE = 8
    PIXEL_GARDEN_GALLOP = 9


class ElevatorPhase(IntEnum):
    IDLE_CLOSED = 0
    OPENING = 1
    OPEN = 2
    CLOSING = 3
    MOVING = 4


class StorybookTheme(IntEnum):
    WHITE = 0
    CREAM = 1
    NIGHT = 2


@dataclass(frozen=True)
class TarcistZone:
    center_x_ft: float
    center_y_ft: float
    width_ft: float = SKY_RAMP_WIDTH_FT
    depth_ft: float = 10.0

    def is_valid(self) -> bool:
        return math.isfinite(self.width_ft) and math.isfinite(self.depth_ft) and \
            abs(self.width_ft - SKY_RAMP_WIDTH_FT) <= 1e-6 and self.depth_ft > 0.0

    def contains(self, x_ft: float, y_ft: float) -> bool:
        if not self.is_valid():
            return False
        hw, hd = self.width_ft * 0.5, self.depth_ft * 0.5
        return (self.center_x_ft - hw <= x_ft <= self.center_x_ft + hw and
                self.center_y_ft - hd <= y_ft <= self.center_y_ft + hd)


def is_storybook_night_hour(hour24: int) -> bool:
    h = hour24 % 24
    return h >= STORYBOOK_NIGHT_START_HOUR or h < STORYBOOK_NIGHT_END_HOUR


def resolve_storybook_theme(hour24: int, user_day_theme: StorybookTheme = StorybookTheme.WHITE) -> StorybookTheme:
    if is_storybook_night_hour(hour24):
        return StorybookTheme.NIGHT
    return StorybookTheme.CREAM if user_day_theme == StorybookTheme.CREAM else StorybookTheme.WHITE


class PortalSession:
    def __init__(self, initial_poodle_id: int) -> None:
        self.current_level = STARTING_LEVEL
        self.current_area = WorldArea.RASTA_MANOR_FOYER
        self.active_poodle_id = initial_poodle_id
        self.saved_prior_poodle_id: Optional[int] = None
        self.hot_water_valve_on = True

    def transition_area(self, target: WorldArea) -> None:
        prev = self.current_area
        if target == WorldArea.STORYBOOK_DECISION_ZONE:
            self.current_area = target
            return
        if target == WorldArea.STORYBOOK_COURSE:
            if self.saved_prior_poodle_id is None and self.active_poodle_id != DYMOND_DAISY_ID:
                self.saved_prior_poodle_id = self.active_poodle_id
                self.active_poodle_id = DYMOND_DAISY_ID
            self.current_area = target
            return
        if target == WorldArea.WANDAS_WARP_HOUSE and prev in (WorldArea.STORYBOOK_COURSE, WorldArea.STORYBOOK_DECISION_ZONE):
            if self.saved_prior_poodle_id is not None:
                self.active_poodle_id = self.saved_prior_poodle_id
                self.saved_prior_poodle_id = None
            self.current_area = target
            return
        self.current_area = target


class LobbyElevator:
    def __init__(self, start_floor: int, min_floor: int, max_floor: int) -> None:
        self.min_floor = min(min_floor, max_floor)
        self.max_floor = max(min_floor, max_floor)
        self.current_floor = max(self.min_floor, min(self.max_floor, start_floor))
        self.target_floor = self.current_floor
        self.phase = ElevatorPhase.IDLE_CLOSED
        self.door_open_ratio = 0.0
        self.beep_triggered = False
        self.hum_active = False
        self._progress = 0.0
        self._timer = 0.0

    def request_floor(self, target: int) -> bool:
        if not (self.min_floor <= target <= self.max_floor):
            return False
        self.target_floor = target
        if target == self.current_floor:
            if self.phase in (ElevatorPhase.IDLE_CLOSED, ElevatorPhase.CLOSING):
                self.phase = ElevatorPhase.OPENING
        elif self.phase == ElevatorPhase.IDLE_CLOSED:
            self.phase = ElevatorPhase.MOVING
            self._progress = 0.0
            self.hum_active = True
        elif self.phase in (ElevatorPhase.OPEN, ElevatorPhase.OPENING):
            self.phase = ElevatorPhase.CLOSING
        return True

    def step(self, dt_sec: float) -> None:
        if not math.isfinite(dt_sec) or dt_sec <= 0.0:
            return
        dt = min(0.25, dt_sec)
        self.beep_triggered = False
        if self.phase == ElevatorPhase.OPENING:
            self.door_open_ratio += dt * 0.85
            if self.door_open_ratio >= 1.0:
                self.door_open_ratio = 1.0
                self.phase = ElevatorPhase.OPEN
                self._timer = 0.0
                self.beep_triggered = True
        elif self.phase == ElevatorPhase.OPEN:
            self._timer += dt
            if self._timer >= 3.5 or self.target_floor != self.current_floor:
                self.phase = ElevatorPhase.CLOSING
        elif self.phase == ElevatorPhase.CLOSING:
            self.door_open_ratio -= dt * 0.85
            if self.door_open_ratio <= 0.0:
                self.door_open_ratio = 0.0
                if self.target_floor != self.current_floor:
                    self.phase = ElevatorPhase.MOVING
                    self._progress = 0.0
                    self.hum_active = True
                else:
                    self.phase = ElevatorPhase.IDLE_CLOSED
                    self.hum_active = False
        elif self.phase == ElevatorPhase.MOVING:
            self.hum_active = True
            self._progress += dt * 0.50
            if self._progress >= 1.0:
                self._progress -= 1.0
                self.current_floor += 1 if self.target_floor > self.current_floor else -1
                self.beep_triggered = True
                if self.current_floor == self.target_floor:
                    self._progress = 0.0
                    self.hum_active = False
                    self.phase = ElevatorPhase.OPENING
        else:
            self.hum_active = False
