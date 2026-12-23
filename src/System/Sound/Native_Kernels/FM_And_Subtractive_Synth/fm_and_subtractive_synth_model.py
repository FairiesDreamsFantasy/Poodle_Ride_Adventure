# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — FM & Subtractive Synthesizer Model (Python 3)
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List


class OscWave(IntEnum):
    SINE = 0
    SAW = 1
    SQUARE = 2
    TRIANGLE = 3


class AdsrStage(IntEnum):
    IDLE = 0
    ATTACK = 1
    DECAY = 2
    SUSTAIN = 3
    RELEASE = 4


class SvfMode(IntEnum):
    LOWPASS = 0
    HIGHPASS = 1
    BANDPASS = 2
    NOTCH = 3


@dataclass(frozen=True)
class AdsrParams:
    attack_s: float = 0.01
    decay_s: float = 0.18
    sustain_level: float = 0.55
    release_s: float = 0.25


def _clamp(x: float, lo: float, hi: float) -> float:
    return lo if not math.isfinite(x) else max(lo, min(hi, x))


def midi_to_hz(midi_note: float) -> float:
    return 440.0 * (2.0 ** ((_clamp(midi_note, 0.0, 127.0) - 69.0) / 12.0))


def polyblep(t: float, dt: float) -> float:
    if dt <= 0.0 or not math.isfinite(dt):
        return 0.0
    if t < dt:
        x = t / dt
        return x + x - x * x - 1.0
    if t > 1.0 - dt:
        x = (t - 1.0) / dt
        return x * x + x + x + 1.0
    return 0.0


class ExponentialAdsr:
    def __init__(self, sample_rate_hz: float, params: AdsrParams) -> None:
        self.fs = _clamp(sample_rate_hz, 8000.0, 192000.0)
        self.params = AdsrParams(
            _clamp(params.attack_s, 0.001, 10.0),
            _clamp(params.decay_s, 0.002, 10.0),
            _clamp(params.sustain_level, 0.0, 1.0),
            _clamp(params.release_s, 0.003, 12.0),
        )
        self.stage = AdsrStage.IDLE
        self.level = 0.0

    def gate_on(self) -> None:
        self.stage = AdsrStage.ATTACK

    def gate_off(self) -> None:
        if self.stage != AdsrStage.IDLE:
            self.stage = AdsrStage.RELEASE

    def tick(self) -> float:
        if self.stage == AdsrStage.IDLE:
            self.level = 0.0
        elif self.stage == AdsrStage.ATTACK:
            self.level += 1.0 / (self.params.attack_s * self.fs)
            if self.level >= 1.0:
                self.level = 1.0
                self.stage = AdsrStage.DECAY
        elif self.stage == AdsrStage.DECAY:
            c = math.exp(-4.60517 / (self.params.decay_s * self.fs))
            self.level = self.params.sustain_level + (self.level - self.params.sustain_level) * c
            if abs(self.level - self.params.sustain_level) < 1.0e-4:
                self.level = self.params.sustain_level
                self.stage = AdsrStage.SUSTAIN
        elif self.stage == AdsrStage.SUSTAIN:
            self.level = self.params.sustain_level
        elif self.stage == AdsrStage.RELEASE:
            self.level *= math.exp(-6.90775 / (self.params.release_s * self.fs))
            if self.level < 1.0e-4:
                self.level = 0.0
                self.stage = AdsrStage.IDLE
        return self.level


class ZdfSvf:
    def __init__(self, sample_rate_hz: float, cutoff_hz: float, q: float = 0.7071) -> None:
        self.k = 1.0
        self.a1 = 0.0
        self.a2 = 0.0
        self.a3 = 0.0
        self.ic1 = 0.0
        self.ic2 = 0.0
        self.configure(sample_rate_hz, cutoff_hz, q)

    def configure(self, sample_rate_hz: float, cutoff_hz: float, q: float) -> None:
        fs = _clamp(sample_rate_hz, 8000.0, 192000.0)
        fc = _clamp(cutoff_hz, 18.0, fs * 0.44)
        g = math.tan(math.pi * fc / fs)
        self.k = 1.0 / _clamp(q, 0.35, 24.0)
        self.a1 = 1.0 / (1.0 + g * (g + self.k))
        self.a2 = g * self.a1
        self.a3 = g * self.a2

    def tick(self, sample: float, mode: SvfMode = SvfMode.LOWPASS) -> float:
        v0 = sample if math.isfinite(sample) else 0.0
        v3 = v0 - self.ic2
        v1 = self.a1 * self.ic1 + self.a2 * v3
        v2 = self.ic2 + self.a2 * self.ic1 + self.a3 * v3
        self.ic1 = 2.0 * v1 - self.ic1
        self.ic2 = 2.0 * v2 - self.ic2
        if abs(self.ic1) < 1.0e-24:
            self.ic1 = 0.0
        if abs(self.ic2) < 1.0e-24:
            self.ic2 = 0.0
        if mode == SvfMode.HIGHPASS:
            return v0 - self.k * v1 - v2
        if mode == SvfMode.BANDPASS:
            return v1
        if mode == SvfMode.NOTCH:
            return v0 - self.k * v1
        return v2


def render_polyblep_saw(freq_hz: float, sample_rate_hz: float, frames: int) -> List[float]:
    fs = _clamp(sample_rate_hz, 8000.0, 192000.0)
    dt = _clamp(freq_hz / fs, 1.0e-6, 0.45)
    phase = 0.0
    out: List[float] = []
    for _ in range(max(0, frames)):
        out.append((2.0 * phase - 1.0) - polyblep(phase, dt))
        phase += dt
        if phase >= 1.0:
            phase -= 1.0
    return out
