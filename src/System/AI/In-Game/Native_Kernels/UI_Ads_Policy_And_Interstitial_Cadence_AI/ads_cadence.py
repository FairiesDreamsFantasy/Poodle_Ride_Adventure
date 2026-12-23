# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
from typing import Tuple

LEVEL_INTERVAL: int = 8
SKIP_UNLOCK_SEC: float = 30.0
AUTO_CONTINUE_SEC: float = 120.0
REVIVE_ZONE_ID: int = 13
WCAG_AA_RATIO: float = 4.5


class AdSessionState(IntEnum):
    IDLE = 0
    LOCKED_PLAY = 1
    SKIPPABLE = 2
    COMPLETED = 3


class AdTriggerKind(IntEnum):
    NONE = 0
    INITIAL_RIDE = 1
    LEVEL_8_STEP = 2
    REVIVE_ZONE_13 = 3


@dataclass(frozen=True)
class Rgb8:
    r: int
    g: int
    b: int


def _linearize(ch: int) -> float:
    c = ch / 255.0
    return (c / 12.92) if c <= 0.03928 else (((c + 0.055) / 1.055) ** 2.4)


def relative_luminance(c: Rgb8) -> float:
    return 0.2126 * _linearize(c.r) + 0.7152 * _linearize(c.g) + 0.0722 * _linearize(c.b)


def contrast_ratio(a: Rgb8, b: Rgb8) -> float:
    la = relative_luminance(a)
    lb = relative_luminance(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def choose_accessible_ink(bg: Rgb8) -> Tuple[Rgb8, float]:
    white = Rgb8(255, 255, 255)
    dark = Rgb8(16, 18, 22)
    rw = contrast_ratio(bg, white)
    rd = contrast_ratio(bg, dark)
    return (white, rw) if rw >= rd else (dark, rd)


class AdsCadenceController:
    def __init__(self) -> None:
        self.state: AdSessionState = AdSessionState.IDLE
        self.trigger: AdTriggerKind = AdTriggerKind.NONE
        self.elapsed_sec: float = 0.0
        self.skip_unlocked: bool = False
        self.gameplay_audio_muted: bool = False
        self.completed_count: int = 0
        self.skipped_count: int = 0
        self.revive_z13_uses: int = 0

    @staticmethod
    def should_trigger_level_break(from_level: int, to_level: int) -> bool:
        return from_level > 0 and to_level == from_level + 1 and (from_level % LEVEL_INTERVAL) == 0

    def can_revive_zone13(self, zone_id: int, max_revives: int = 1) -> bool:
        return zone_id == REVIVE_ZONE_ID and self.revive_z13_uses < max(1, max_revives)

    def begin(self, trigger: AdTriggerKind) -> bool:
        if trigger == AdTriggerKind.NONE:
            return False
        self.state = AdSessionState.LOCKED_PLAY
        self.trigger = trigger
        self.elapsed_sec = 0.0
        self.skip_unlocked = False
        self.gameplay_audio_muted = True
        if trigger == AdTriggerKind.REVIVE_ZONE_13:
            self.revive_z13_uses += 1
        return True

    def tick(self, dt_sec: float) -> bool:
        if dt_sec < 0.0 or self.state not in (AdSessionState.LOCKED_PLAY, AdSessionState.SKIPPABLE):
            return False
        self.elapsed_sec += dt_sec
        if self.elapsed_sec >= SKIP_UNLOCK_SEC:
            self.skip_unlocked = True
            self.state = AdSessionState.SKIPPABLE
        if self.elapsed_sec >= AUTO_CONTINUE_SEC:
            self.state = AdSessionState.COMPLETED
            self.gameplay_audio_muted = False
            self.completed_count += 1
            return True
        return False

    def request_skip(self) -> bool:
        if self.state != AdSessionState.SKIPPABLE or not self.skip_unlocked:
            return False
        self.state = AdSessionState.COMPLETED
        self.gameplay_audio_muted = False
        self.skipped_count += 1
        self.completed_count += 1
        return True

    def seconds_until_skip(self) -> float:
        return 0.0 if self.skip_unlocked else max(0.0, SKIP_UNLOCK_SEC - self.elapsed_sec)

    def seconds_until_auto(self) -> float:
        if self.state in (AdSessionState.COMPLETED, AdSessionState.IDLE):
            return 0.0
        return max(0.0, AUTO_CONTINUE_SEC - self.elapsed_sec)
