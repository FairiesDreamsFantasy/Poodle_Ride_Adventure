# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Gamepad Physics & Dual-Role 'A' Reference Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math


TRIGGER_PRESS_THRESH = 0.45
TRIGGER_RELEASE_THRESH = 0.25
MAX_HAPTIC_INTENSITY = 0.85
MAX_HAPTIC_DURATION_MS = 450.0


class GamepadVendor(IntEnum):
    XBOX = 0
    NINTENDO = 1
    PLAYSTATION = 2
    GENERIC_HID = 3


class ButtonAResolution(IntEnum):
    IDLE = 0
    JUMP = 1
    INTERACT = 2
    UI_CONFIRM = 3


@dataclass(frozen=True)
class StickCurveConfig:
    inner_deadzone: float = 0.14
    outer_saturation: float = 0.94
    cubic_blend: float = 0.45


@dataclass(frozen=True)
class ShapedStick:
    x: float
    y: float
    magnitude: float
    angle_rad: float


@dataclass(frozen=True)
class HapticCommand:
    low_freq: float
    high_freq: float
    duration_ms: float
    throttled: bool


def shape_stick(raw_x: float, raw_y: float, cfg: StickCurveConfig = StickCurveConfig()) -> ShapedStick:
    inner = max(0.0, min(0.5, cfg.inner_deadzone))
    outer = max(inner + 0.05, min(1.0, cfg.outer_saturation))
    blend = max(0.0, min(1.0, cfg.cubic_blend))

    rx = max(-1.0, min(1.0, raw_x))
    ry = max(-1.0, min(1.0, raw_y))
    mag = math.hypot(rx, ry)

    if mag <= inner or mag < 1e-6:
        return ShapedStick(0.0, 0.0, 0.0, 0.0)

    norm = max(0.0, min(1.0, (mag - inner) / (outer - inner)))
    shaped = (1.0 - blend) * norm + blend * (norm ** 3)
    inv = 1.0 / mag
    sx = rx * inv * shaped
    sy = ry * inv * shaped
    return ShapedStick(sx, sy, shaped, math.atan2(sy, sx))


def extract_primary_a(vendor: GamepadVendor, raw_mask: int) -> bool:
    if vendor == GamepadVendor.NINTENDO:
        return bool(raw_mask & (1 << 1)) or bool(raw_mask & (1 << 0))
    return bool(raw_mask & (1 << 0))


@dataclass
class GamepadPhysicsModel:
    vendor: GamepadVendor = GamepadVendor.XBOX
    left_engaged: bool = False
    left_filtered: float = 0.0
    right_engaged: bool = False
    right_filtered: float = 0.0
    prev_a_pressed: bool = False
    thermal_load: float = 0.0

    def _update_trigger(self, engaged: bool, filtered: float, raw: float, alpha: float) -> tuple[bool, float]:
        clamped = max(0.0, min(1.0, raw))
        a = max(0.05, min(1.0, alpha))
        filtered = filtered + a * (clamped - filtered)
        if not engaged and filtered >= TRIGGER_PRESS_THRESH:
            engaged = True
        elif engaged and filtered <= TRIGGER_RELEASE_THRESH:
            engaged = False
        return engaged, filtered

    def update_left_trigger(self, raw: float, alpha: float = 0.35) -> bool:
        self.left_engaged, self.left_filtered = self._update_trigger(
            self.left_engaged, self.left_filtered, raw, alpha
        )
        return self.left_engaged

    def update_right_trigger(self, raw: float, alpha: float = 0.35) -> bool:
        self.right_engaged, self.right_filtered = self._update_trigger(
            self.right_engaged, self.right_filtered, raw, alpha
        )
        return self.right_engaged

    def resolve_button_a(
        self,
        raw_mask: int,
        ui_modal_active: bool,
        interactable_in_range: bool,
        grounded: bool,
    ) -> ButtonAResolution:
        curr = extract_primary_a(self.vendor, raw_mask)
        rising = curr and not self.prev_a_pressed
        self.prev_a_pressed = curr

        if not rising:
            return ButtonAResolution.IDLE
        if ui_modal_active:
            return ButtonAResolution.UI_CONFIRM
        if interactable_in_range:
            return ButtonAResolution.INTERACT
        return ButtonAResolution.JUMP if grounded else ButtonAResolution.IDLE

    def shape_haptics(
        self,
        requested_low: float,
        requested_high: float,
        requested_duration_ms: float,
        dt_sec: float,
    ) -> HapticCommand:
        dt = max(0.0, min(1.0, dt_sec))
        self.thermal_load *= math.exp(-dt / 2.5)

        low = max(0.0, min(MAX_HAPTIC_INTENSITY, requested_low))
        high = max(0.0, min(MAX_HAPTIC_INTENSITY, requested_high))
        dur = max(0.0, min(MAX_HAPTIC_DURATION_MS, requested_duration_ms))

        throttled = False
        if self.thermal_load > 0.75:
            scale = max(0.2, min(1.0, 1.0 - (self.thermal_load - 0.75) * 2.5))
            low *= scale
            high *= scale
            throttled = True

        energy = 0.5 * (low + high) * (dur / 1000.0)
        self.thermal_load = max(0.0, min(1.2, self.thermal_load + energy))
        return HapticCommand(low, high, dur, throttled)
