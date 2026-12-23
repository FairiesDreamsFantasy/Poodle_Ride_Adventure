# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Multi-Touch Tracker & Touch Deck Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import IntEnum
import math
from typing import Dict, List


MAX_POINTERS = 10
PALM_REJECT_RADIUS_PX = 42.0
VELOCITY_ALPHA = 0.35


class TouchZoneRole(IntEnum):
    NONE = 0
    THUMBSTICK = 1
    ACTION_BUTTON = 2
    DECK_TOGGLE = 3
    PAUSE_BUTTON = 4


@dataclass(frozen=True)
class TouchButtonRect:
    action_id: int
    role: TouchZoneRole
    x: float
    y: float
    width: float
    height: float
    requires_expanded: bool = False


@dataclass(frozen=True)
class ThumbstickZone:
    center_x: float
    center_y: float
    outer_radius_px: float = 64.0
    inner_deadzone_px: float = 8.0


@dataclass(frozen=True)
class TouchDeckFrame:
    stick_x: float = 0.0
    stick_y: float = 0.0
    stick_magnitude: float = 0.0
    active_button_mask: int = 0
    active_finger_count: int = 0
    suppressed_by_hardware: bool = False


@dataclass
class _TouchSlot:
    pointer_id: int
    curr_x: float
    curr_y: float
    last_ts_ms: float
    palm_rejected: bool = False
    vel_x: float = 0.0
    vel_y: float = 0.0
    role: TouchZoneRole = TouchZoneRole.NONE
    action_id: int = 0


@dataclass
class TouchTrackerModel:
    stick: ThumbstickZone
    deck_expanded: bool = False
    hardware_connected: bool = False
    buttons: List[TouchButtonRect] = field(default_factory=list)
    slots: Dict[int, _TouchSlot] = field(default_factory=dict)

    def set_hardware_connected(self, connected: bool) -> None:
        self.hardware_connected = connected
        if connected:
            self.slots.clear()

    def register_button(self, btn: TouchButtonRect) -> None:
        self.buttons.append(btn)

    def pointer_down(
        self, pointer_id: int, x: float, y: float, radius_px: float, ts_ms: float
    ) -> bool:
        if self.hardware_connected:
            return False
        if pointer_id not in self.slots and len(self.slots) >= MAX_POINTERS:
            return False

        palm = radius_px > PALM_REJECT_RADIUS_PX
        role = TouchZoneRole.NONE
        action_id = 0

        if not palm:
            dx = x - self.stick.center_x
            dy = y - self.stick.center_y
            hit_r = self.stick.outer_radius_px * 1.25
            if (dx * dx + dy * dy) <= (hit_r * hit_r):
                role = TouchZoneRole.THUMBSTICK
            else:
                for btn in self.buttons:
                    if btn.requires_expanded and not self.deck_expanded:
                        continue
                    if btn.x <= x <= (btn.x + btn.width) and btn.y <= y <= (btn.y + btn.height):
                        role = btn.role
                        action_id = btn.action_id
                        break

        self.slots[pointer_id] = _TouchSlot(
            pointer_id=pointer_id,
            curr_x=x,
            curr_y=y,
            last_ts_ms=ts_ms,
            palm_rejected=palm,
            role=role,
            action_id=action_id,
        )
        return True

    def pointer_move(
        self, pointer_id: int, x: float, y: float, radius_px: float, ts_ms: float
    ) -> bool:
        if self.hardware_connected or pointer_id not in self.slots:
            return False
        slot = self.slots[pointer_id]
        dt_ms = ts_ms - slot.last_ts_ms
        if dt_ms > 0.5:
            dt_sec = dt_ms / 1000.0
            vx = (x - slot.curr_x) / dt_sec
            vy = (y - slot.curr_y) / dt_sec
            slot.vel_x += VELOCITY_ALPHA * (vx - slot.vel_x)
            slot.vel_y += VELOCITY_ALPHA * (vy - slot.vel_y)
        slot.curr_x = x
        slot.curr_y = y
        slot.last_ts_ms = ts_ms
        if radius_px > PALM_REJECT_RADIUS_PX:
            slot.palm_rejected = True
        return True

    def pointer_up(self, pointer_id: int) -> bool:
        return self.slots.pop(pointer_id, None) is not None

    def evaluate(self) -> TouchDeckFrame:
        if self.hardware_connected:
            return TouchDeckFrame(suppressed_by_hardware=True)

        sx = 0.0
        sy = 0.0
        smag = 0.0
        mask = 0
        fingers = 0
        span = max(1.0, self.stick.outer_radius_px - self.stick.inner_deadzone_px)

        for slot in self.slots.values():
            if slot.palm_rejected:
                continue
            fingers += 1
            if slot.role == TouchZoneRole.THUMBSTICK:
                dx = slot.curr_x - self.stick.center_x
                dy = slot.curr_y - self.stick.center_y
                dist = math.hypot(dx, dy)
                if dist > self.stick.inner_deadzone_px and dist > 1e-5:
                    norm = max(0.0, min(1.0, (dist - self.stick.inner_deadzone_px) / span))
                    sx = (dx / dist) * norm
                    sy = (dy / dist) * norm
                    smag = norm
            elif slot.role != TouchZoneRole.NONE and 0 <= slot.action_id < 32:
                mask |= (1 << slot.action_id)

        return TouchDeckFrame(
            stick_x=sx,
            stick_y=sy,
            stick_magnitude=smag,
            active_button_mask=mask,
            active_finger_count=fingers,
            suppressed_by_hardware=False,
        )
