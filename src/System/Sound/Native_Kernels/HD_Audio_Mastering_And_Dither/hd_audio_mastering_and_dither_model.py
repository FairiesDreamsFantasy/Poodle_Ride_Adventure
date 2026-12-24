# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — HD Audio Mastering, True-Peak & Dither Model (Python 3)
"""

from __future__ import annotations

import math
from typing import Tuple

INV_SQRT2: float = 0.7071067811865476


class TpdfDither:
    def __init__(self, seed: int = 0x243F6A88) -> None:
        self.rng = (seed & 0xFFFFFFFF) or 0x243F6A88
        self.err1 = 0.0
        self.err2 = 0.0

    def _next_u32(self) -> int:
        x = self.rng
        x = (x ^ ((x << 13) & 0xFFFFFFFF)) & 0xFFFFFFFF
        x = (x ^ (x >> 17)) & 0xFFFFFFFF
        x = (x ^ ((x << 5) & 0xFFFFFFFF)) & 0xFFFFFFFF
        self.rng = x
        return x

    def _next_tpdf(self) -> float:
        u1 = (self._next_u32() >> 8) / 16777216.0
        u2 = (self._next_u32() >> 8) / 16777216.0
        return u1 - u2

    def quantize(self, sample: float, bits: int = 16, noise_shaping: bool = True) -> int:
        s = max(-1.0, min(1.0, sample)) if math.isfinite(sample) else 0.0
        max_i = 8388607 if bits == 24 else 32767
        min_i = -max_i - 1
        scaled = s * max_i + ((1.60 * self.err1 - 0.65 * self.err2) if noise_shaping else 0.0)
        rounded = math.floor(scaled + self._next_tpdf() + 0.5)
        q_err = scaled - rounded
        if not math.isfinite(q_err) or abs(q_err) > 4.0:
            q_err = 0.0
        self.err2, self.err1 = self.err1, q_err
        return max(min_i, min(max_i, int(rounded)))


class TruePeak4xMeter:
    def __init__(self) -> None:
        self.h = [0.0, 0.0, 0.0, 0.0]
        self.max_true_peak_linear = 0.0

    def tick(self, sample: float) -> float:
        x = sample if math.isfinite(sample) else 0.0
        self.h = [self.h[1], self.h[2], self.h[3], x]
        xm1, x0, x1, x2 = self.h
        c1 = 0.5 * (x1 - xm1)
        c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2
        c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1)
        peak = abs(x0)
        for sub in (1, 2, 3):
            t = 0.25 * sub
            peak = max(peak, abs(((c3 * t + c2) * t + c1) * t + x0))
        if peak > self.max_true_peak_linear:
            self.max_true_peak_linear = peak
        return peak

    def max_dbtp(self) -> float:
        return -140.0 if self.max_true_peak_linear <= 1.0e-7 else 20.0 * math.log10(self.max_true_peak_linear)


class MidSideImager:
    def __init__(self, sample_rate_hz: float = 48000.0, stereo_width: float = 1.0, bass_mono_hz: float = 110.0) -> None:
        fs = max(8000.0, min(192000.0, sample_rate_hz))
        fc = max(20.0, min(400.0, bass_mono_hz))
        rc = 1.0 / (2.0 * math.pi * fc)
        self.hp_a = rc / (rc + 1.0 / fs)
        self.stereo_width = max(0.0, min(2.0, stereo_width))
        self.x1 = 0.0
        self.y1 = 0.0

    def process_sample(self, left: float, right: float) -> Tuple[float, float]:
        l = left if math.isfinite(left) else 0.0
        r = right if math.isfinite(right) else 0.0
        mid = (l + r) * INV_SQRT2
        side_raw = (l - r) * INV_SQRT2
        side_hp = self.hp_a * (self.y1 + side_raw - self.x1)
        if abs(side_hp) < 1.0e-24:
            side_hp = 0.0
        self.x1, self.y1 = side_raw, side_hp
        side = side_hp * self.stereo_width
        return (
            max(-1.5, min(1.5, (mid + side) * INV_SQRT2)),
            max(-1.5, min(1.5, (mid - side) * INV_SQRT2)),
        )
