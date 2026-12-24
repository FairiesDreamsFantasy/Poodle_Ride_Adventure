# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

PET_GAIN_STD_A: float = 1.040
PET_GAIN_ABIGAIL: float = 1.050


class CraftedPetProfile(IntEnum):
    UNKNOWN = 0
    ABIGAY = 1
    ANNINNE_AMELIA = 2
    DYMOND = 3
    ABIGAIL = 4


def canonical_petting_gain(profile: CraftedPetProfile) -> float:
    if profile in (CraftedPetProfile.ABIGAY, CraftedPetProfile.ANNINNE_AMELIA, CraftedPetProfile.DYMOND):
        return PET_GAIN_STD_A
    if profile == CraftedPetProfile.ABIGAIL:
        return PET_GAIN_ABIGAIL
    return 0.0


@dataclass
class PettingTactileState:
    profile: CraftedPetProfile
    target_gain: float = 0.0
    curl_compression_mm: float = 0.0
    curl_velocity_mm_s: float = 0.0
    affection_norm: float = 0.0
    _z1: float = 0.0
    _z2: float = 0.0

    def __post_init__(self) -> None:
        self.target_gain = canonical_petting_gain(self.profile)

    def step(self, pressure_n: float, stroke_speed_mps: float, dt_sec: float, fs_hz: float = 48000.0) -> float:
        if self.target_gain <= 0.0 or dt_sec <= 0.0:
            return 0.0
        dt = max(1e-6, min(0.05, dt_sec))
        p = max(0.0, min(45.0, pressure_n))
        v = max(0.0, min(2.5, abs(stroke_speed_mps)))
        accel = 320.0 * (p / 1.65 - self.curl_compression_mm) - 34.0 * self.curl_velocity_mm_s
        self.curl_velocity_mm_s += accel * dt
        self.curl_compression_mm = max(0.0, min(28.0, self.curl_compression_mm + self.curl_velocity_mm_s * dt))

        excit = (v * 0.48 + 0.04) * (0.3 + 0.7 * (self.curl_compression_mm / 18.0))
        w0 = 2.0 * math.pi * (340.0 + 480.0 * v) / max(8000.0, fs_hz)
        alpha = math.sin(w0) / (2.0 * 1.45)
        norm = 1.0 / (1.0 + alpha)
        b0 = alpha * norm
        a1 = (-2.0 * math.cos(w0)) * norm
        a2 = (1.0 - alpha) * norm
        bp = b0 * excit + self._z1
        self._z1 = -a1 * bp + self._z2
        self._z2 = -b0 * excit - a2 * bp

        self.affection_norm = max(0.0, min(1.0, self.affection_norm + (0.32 * dt if p > 0.1 and v > 0.02 else -0.08 * dt)))
        return self.target_gain * max(0.0, min(1.0, abs(bp) + 0.28 * excit))
