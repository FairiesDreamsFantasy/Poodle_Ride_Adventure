# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Granular Texture & Musical BGM Sequencer Model (Python 3)
"""

from __future__ import annotations

from enum import IntEnum
import math
from typing import List

BGM_PPQN: int = 960


class MusicScale(IntEnum):
    MAJOR = 0
    NATURAL_MINOR = 1
    DORIAN = 2
    MIXOLYDIAN = 3
    PENTATONIC_MAJOR = 4
    LYDIAN = 5


SCALE_MASKS = (0x0AB5, 0x05AD, 0x06AD, 0x06B5, 0x0295, 0x0AD5)


def euclidean_rhythm(pulses: int, steps: int, rotation: int = 0) -> List[bool]:
    n = max(1, min(32, steps))
    k = max(0, min(n, pulses))
    raw = [False] * n
    bucket = 0
    for i in range(n):
        bucket += k
        if bucket >= n:
            bucket -= n
            raw[i] = True
    r = rotation % n
    out = [False] * n
    for i in range(n):
        out[(i + r) % n] = raw[i]
    return out


def quantize_to_scale(midi_note: int, root_pc: int, scale: MusicScale) -> int:
    clamped = max(0, min(127, midi_note))
    root = root_pc % 12
    mask = SCALE_MASKS[int(scale) % len(SCALE_MASKS)]
    for d in range(7):
        if clamped + d <= 127 and (mask & (1 << ((clamped + d - root) % 12))):
            return clamped + d
        if d > 0 and clamped - d >= 0 and (mask & (1 << ((clamped - d - root) % 12))):
            return clamped - d
    return clamped


def swing_delay_seconds(bpm: float, swing_ratio: float, step16: int) -> float:
    if (step16 & 1) == 0:
        return 0.0
    b = max(30.0, min(300.0, bpm))
    sw = max(0.50, min(0.72, swing_ratio))
    return (sw - 0.50) * (60.0 / (b * 2.0))


class BgmTransport:
    def __init__(self, sample_rate_hz: float = 48000.0, bpm: float = 112.0, beats_per_bar: int = 4) -> None:
        self.sample_rate_hz = max(8000.0, min(192000.0, sample_rate_hz))
        self.bpm = max(30.0, min(300.0, bpm))
        self.target_bpm = self.bpm
        self.slew_bpm_per_sec = 40.0
        self.beats_per_bar = max(1, min(16, beats_per_bar))
        self.tick_accum = 0.0
        self.total_ticks = 0
        self.current_bar = 0
        self.current_beat = 0
        self.current_step16 = 0

    def advance(self, frames: int) -> int:
        if frames <= 0:
            return 0
        dt = frames / self.sample_rate_hz
        diff = self.target_bpm - self.bpm
        max_d = self.slew_bpm_per_sec * dt
        self.bpm = self.target_bpm if abs(diff) <= max_d else self.bpm + math.copysign(max_d, diff)

        self.tick_accum += (self.bpm / 60.0) * BGM_PPQN * dt
        elapsed = int(math.floor(self.tick_accum))
        self.tick_accum -= elapsed
        self.total_ticks += elapsed

        ticks_per_bar = BGM_PPQN * self.beats_per_bar
        self.current_bar = self.total_ticks // ticks_per_bar
        bar_ticks = self.total_ticks % ticks_per_bar
        self.current_beat = bar_ticks // BGM_PPQN
        self.current_step16 = (bar_ticks // (BGM_PPQN // 4)) % (self.beats_per_bar * 4)
        return elapsed
