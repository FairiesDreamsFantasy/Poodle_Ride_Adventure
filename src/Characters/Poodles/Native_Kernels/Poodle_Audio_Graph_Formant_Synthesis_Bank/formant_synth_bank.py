# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Tuple

ABIGAY_MAIN_YIP_GAIN = 0.5125


class VoiceProfileId(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3
    CLASSIC_A = 4
    CLASSIC_AA = 5
    BABYLONIAN = 6


@dataclass(frozen=True)
class FormantBand:
    center_hz: float
    bandwidth_hz: float
    amplitude: float


@dataclass(frozen=True)
class VoicePreset:
    profile_id: VoiceProfileId
    f0_hz: float
    output_gain: float
    open_quotient: float
    bands: Tuple[FormantBand, ...]
    crafted_allowed: bool


@dataclass
class BiquadState:
    b0: float = 0.0
    b1: float = 0.0
    b2: float = 0.0
    a1: float = 0.0
    a2: float = 0.0
    z1: float = 0.0
    z2: float = 0.0

    @classmethod
    def bandpass(cls, fs: float, fc: float, bw: float) -> "BiquadState":
        sr = max(8000.0, fs)
        center = max(60.0, min(0.45 * sr, fc))
        width = max(15.0, bw)
        w0 = 2.0 * math.pi * center / sr
        q = max(0.25, center / width)
        alpha = math.sin(w0) / (2.0 * q)
        a0 = 1.0 + alpha
        return cls(alpha / a0, 0.0, -alpha / a0, (-2.0 * math.cos(w0)) / a0, (1.0 - alpha) / a0, 0.0, 0.0)

    def step(self, x: float) -> float:
        y = self.b0 * x + self.z1
        self.z1 = self.b1 * x - self.a1 * y + self.z2
        self.z2 = self.b2 * x - self.a2 * y
        return y


def get_preset(profile_id: VoiceProfileId) -> VoicePreset:
    if profile_id == VoiceProfileId.BABYLONIAN:
        return VoicePreset(profile_id, 0.0, 0.0, 0.0, (), False)
    table = {
        VoiceProfileId.ABIGAY: VoicePreset(
            profile_id, 360.0, ABIGAY_MAIN_YIP_GAIN, 0.56,
            (FormantBand(680, 95, 0.88), FormantBand(1420, 130, 0.64), FormantBand(2680, 185, 0.36), FormantBand(3750, 240, 0.18)), True,
        ),
        VoiceProfileId.ANNINNE_AMELIA: VoicePreset(
            profile_id, 374.0, 0.500, 0.54,
            (FormantBand(705, 92, 0.86), FormantBand(1480, 128, 0.66), FormantBand(2790, 180, 0.38), FormantBand(3890, 235, 0.20)), True,
        ),
        VoiceProfileId.DYMOND: VoicePreset(
            profile_id, 330.0, 0.500, 0.62,
            (FormantBand(590, 105, 0.92), FormantBand(1310, 140, 0.62), FormantBand(2520, 195, 0.34), FormantBand(3520, 250, 0.16)), True,
        ),
        VoiceProfileId.ABIGAIL: VoicePreset(
            profile_id, 385.0, 0.500, 0.52,
            (FormantBand(725, 88, 0.84), FormantBand(1560, 122, 0.68), FormantBand(2880, 175, 0.40), FormantBand(4020, 225, 0.22)), True,
        ),
        VoiceProfileId.CLASSIC_AA: VoicePreset(
            profile_id, 320.0, 0.480, 0.64,
            (FormantBand(560, 110, 0.90), FormantBand(1240, 150, 0.58), FormantBand(2400, 210, 0.30), FormantBand(3380, 260, 0.14)), True,
        ),
        VoiceProfileId.CLASSIC_A: VoicePreset(
            profile_id, 345.0, 0.485, 0.60,
            (FormantBand(620, 102, 0.89), FormantBand(1360, 142, 0.60), FormantBand(2580, 200, 0.32), FormantBand(3600, 250, 0.15)), True,
        ),
    }
    return table[profile_id]


def glottal_excitation(phase_01: float, open_quotient: float) -> float:
    t = phase_01 - math.floor(phase_01)
    oq = max(0.25, min(0.88, open_quotient))
    if t >= oq:
        return 0.0
    u = t / oq
    return (3.0 * u * u - 4.0 * u * u * u) * (1.0 - u)


def render_yip(profile_id: VoiceProfileId, sample_rate_hz: float = 48000.0, duration_s: float = 0.22) -> List[float]:
    preset = get_preset(profile_id)
    dur = max(0.05, duration_s)
    sr = max(8000.0, sample_rate_hz)
    count = int(math.ceil(dur * sr))
    if not preset.crafted_allowed:
        return [0.0] * count
    filters = [BiquadState.bandpass(sr, b.center_hz, b.bandwidth_hz) for b in preset.bands]
    phase = 0.0
    dphi = preset.f0_hz / sr
    out: List[float] = []
    for i in range(count):
        t_s = i / sr
        env = math.sin(math.pi * (t_s / dur)) * math.exp(-2.2 * (t_s / dur)) if t_s < dur else 0.0
        g = glottal_excitation(phase, preset.open_quotient)
        phase = (phase + dphi) % 1.0
        tract = sum(b.amplitude * f.step(g) for b, f in zip(preset.bands, filters))
        out.append(math.tanh(tract * env) * preset.output_gain)
    return out
