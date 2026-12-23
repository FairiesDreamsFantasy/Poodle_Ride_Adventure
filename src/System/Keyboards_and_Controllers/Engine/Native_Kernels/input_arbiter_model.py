# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Unified Input Arbiter Reference Model (Python 3).

Scientific verification harness mirroring C11/C++20/WASM input modality
hysteresis, lock-free ring queueing, and UI-context movement gating.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import IntEnum
import math
from typing import List


RING_CAPACITY = 64
MAX_ACTION_SLOTS = 32
HARDWARE_HYSTERESIS_MS = 250.0
FIXED_STEP_MS = 1000.0 / 60.0


class InputModality(IntEnum):
    NONE = 0
    KEYBOARD = 1
    GAMEPAD = 2
    TOUCHSCREEN = 3


class UiContext(IntEnum):
    GAMEPLAY = 0
    STORYBOOK = 1
    INVENTORY = 2
    MODAL = 3
    PAUSED = 4


@dataclass(frozen=True)
class InputEvent:
    timestamp_us: int
    sequence_id: int
    action_id: int
    modality: InputModality
    pressed: bool
    analog_value: float = 1.0
    axis_x: float = 0.0
    axis_y: float = 0.0


@dataclass(frozen=True)
class ActionFrame:
    held_mask: int
    pressed_edge_mask: int
    released_edge_mask: int
    move_x: float
    move_y: float
    turn_rate_norm: float
    touch_controls_visible: bool
    movement_allowed: bool
    active_modality: InputModality
    tick: int


@dataclass
class InputArbiterModel:
    touch_capable: bool
    keyboard_connected: bool = False
    gamepad_connected: bool = False
    touch_deck_visible: bool = False
    touch_deck_expanded: bool = False
    last_hardware_ms: float = -10000.0
    active_modality: InputModality = InputModality.KEYBOARD
    ui_context: UiContext = UiContext.GAMEPLAY
    prev_held_mask: int = 0
    curr_held_mask: int = 0
    analog: List[float] = field(default_factory=lambda: [0.0] * MAX_ACTION_SLOTS)
    axis_x: float = 0.0
    axis_y: float = 0.0
    accumulator_ms: float = 0.0
    tick: int = 0
    queue: List[InputEvent] = field(default_factory=list)
    dropped_count: int = 0

    def __post_init__(self) -> None:
        self.touch_deck_visible = self.touch_capable
        self.active_modality = (
            InputModality.TOUCHSCREEN if self.touch_capable else InputModality.KEYBOARD
        )

    def set_hardware_presence(
        self, keyboard_connected: bool, gamepad_connected: bool, now_ms: float
    ) -> None:
        had_hw = self.keyboard_connected or self.gamepad_connected
        has_hw = keyboard_connected or gamepad_connected
        self.keyboard_connected = keyboard_connected
        self.gamepad_connected = gamepad_connected

        if has_hw:
            self.touch_deck_visible = False
            self.last_hardware_ms = now_ms
            self.active_modality = (
                InputModality.GAMEPAD if gamepad_connected else InputModality.KEYBOARD
            )
        elif had_hw and self.touch_capable:
            self.touch_deck_visible = True
            self.active_modality = InputModality.TOUCHSCREEN

    def set_ui_context(self, context: UiContext) -> None:
        self.ui_context = context
        if context != UiContext.GAMEPLAY:
            for slot in range(6):
                self.curr_held_mask &= ~(1 << slot)
                self.analog[slot] = 0.0
            self.axis_x = 0.0
            self.axis_y = 0.0

    def enqueue(self, evt: InputEvent) -> bool:
        if len(self.queue) >= RING_CAPACITY:
            self.dropped_count += 1
            return False
        self.queue.append(evt)
        return True

    def should_show_touch_controls(self, now_ms: float) -> bool:
        if not self.touch_capable or self.keyboard_connected or self.gamepad_connected:
            return False
        if (now_ms - self.last_hardware_ms) < HARDWARE_HYSTERESIS_MS:
            return False
        return self.touch_deck_visible

    def step(self, delta_ms: float, now_ms: float) -> ActionFrame:
        while self.queue:
            evt = self.queue.pop(0)
            self._apply_event(evt, now_ms)

        clamped_dt = max(0.0, min(200.0, delta_ms))
        self.accumulator_ms += clamped_dt
        steps = 0
        while self.accumulator_ms >= FIXED_STEP_MS and steps < 8:
            self.accumulator_ms -= FIXED_STEP_MS
            self.tick += 1
            steps += 1

        prev = self.prev_held_mask
        curr = self.curr_held_mask
        allow_move = self.ui_context == UiContext.GAMEPLAY

        move_x = 0.0
        move_y = 0.0
        turn_rate = 0.0
        if allow_move:
            fwd = self.analog[0] - self.analog[1]
            strafe = self.analog[5] - self.analog[4]
            vx = strafe + self.axis_x
            vy = fwd + self.axis_y
            mag = math.hypot(vx, vy)
            if mag > 1.0:
                vx /= mag
                vy /= mag
            move_x = vx
            move_y = vy
            turn_rate = max(-1.0, min(1.0, self.analog[3] - self.analog[2]))

        self.prev_held_mask = curr
        return ActionFrame(
            held_mask=curr,
            pressed_edge_mask=curr & (~prev),
            released_edge_mask=(~curr) & prev,
            move_x=move_x,
            move_y=move_y,
            turn_rate_norm=turn_rate,
            touch_controls_visible=self.should_show_touch_controls(now_ms),
            movement_allowed=allow_move,
            active_modality=self.active_modality,
            tick=self.tick,
        )

    def _apply_event(self, evt: InputEvent, now_ms: float) -> None:
        if evt.modality in (InputModality.KEYBOARD, InputModality.GAMEPAD):
            self.last_hardware_ms = now_ms
            self.touch_deck_visible = False
            self.active_modality = evt.modality
        elif evt.modality == InputModality.TOUCHSCREEN:
            if (
                not self.keyboard_connected
                and not self.gamepad_connected
                and (now_ms - self.last_hardware_ms) >= HARDWARE_HYSTERESIS_MS
            ):
                self.touch_deck_visible = True
                self.active_modality = InputModality.TOUCHSCREEN

        blocked = self.ui_context != UiContext.GAMEPLAY and evt.action_id <= 5
        if 0 <= evt.action_id < MAX_ACTION_SLOTS and not blocked:
            bit = 1 << evt.action_id
            if evt.pressed:
                self.curr_held_mask |= bit
                lvl = evt.analog_value if evt.analog_value > 0.0 else 1.0
                self.analog[evt.action_id] = max(0.0, min(1.0, lvl))
            else:
                self.curr_held_mask &= ~bit
                self.analog[evt.action_id] = 0.0

        if self.ui_context == UiContext.GAMEPLAY:
            self.axis_x = max(-1.0, min(1.0, evt.axis_x))
            self.axis_y = max(-1.0, min(1.0, evt.axis_y))
