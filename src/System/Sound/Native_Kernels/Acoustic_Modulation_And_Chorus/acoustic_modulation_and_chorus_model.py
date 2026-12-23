# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Acoustic Modulation, Chorus & Hilbert Shifter Model (Python 3)
"""

from __future__ import annotations

import math

HILBERT_I = (0.6923878, 0.9360654322959, 0.9882295226860, 0.9987488452737)
HILBERT_Q = (0.4021921162426, 0.8561710882420, 0.9722909545651, 0.9952884791278)


class Allpass1P:
    def __init__(self, a: float = 0.0) -> None:
        self.a = a
        self.x1 = 0.0
        self.y1 = 0.0

    def tick(self, x: float) -> float:
        y = self.a * x + self.x1 - self.a * self.y1
        if not math.isfinite(y) or abs(y) < 1.0e-24:
            y = 0.0
        self.x1, self.y1 = x, y
        return y


class Phaser6:
    def __init__(self, fs: float = 48000.0, lfo_rate_hz: float = 0.35, min_hz: float = 320.0, max_hz: float = 2600.0, feedback: float = 0.45, wet_mix: float = 0.5) -> None:
        self.fs = max(8000.0, min(192000.0, fs))
        self.lfo_rate_hz = max(0.05, min(10.0, lfo_rate_hz))
        self.min_hz = max(80.0, min(4000.0, min_hz))
        self.max_hz = max(self.min_hz + 50.0, min(self.fs * 0.40, max_hz))
        self.feedback = max(-0.82, min(0.82, feedback))
        self.wet_mix = max(0.0, min(1.0, wet_mix))
        self.lfo_phase = 0.0
        self.last_out = 0.0
        self.stages = [Allpass1P() for _ in range(6)]

    def tick(self, sample: float) -> float:
        x = sample if math.isfinite(sample) else 0.0
        lfo = 0.5 * (1.0 + math.sin(self.lfo_phase))
        fc = self.min_hz * ((self.max_hz / self.min_hz) ** lfo)
        t = math.tan(math.pi * fc / self.fs)
        a = max(-0.995, min(0.995, (1.0 - t) / (1.0 + t)))
        sig = max(-2.0, min(2.0, x + self.feedback * self.last_out))
        for st in self.stages:
            st.a = a
            sig = st.tick(sig)
        self.last_out = sig
        self.lfo_phase = (self.lfo_phase + 2.0 * math.pi * self.lfo_rate_hz / self.fs) % (2.0 * math.pi)
        return max(-1.5, min(1.5, x * (1.0 - 0.5 * self.wet_mix) + sig * (0.5 * self.wet_mix)))


class HilbertShifter:
    def __init__(self, fs: float = 48000.0, shift_hz: float = 0.0) -> None:
        self.fs = max(8000.0, min(192000.0, fs))
        self.shift_hz = max(-2000.0, min(2000.0, shift_hz))
        self.phase = 0.0
        self.delay_i = 0.0
        self.branch_i = [Allpass1P(p) for p in HILBERT_I]
        self.branch_q = [Allpass1P(p) for p in HILBERT_Q]

    def tick(self, sample: float) -> float:
        x = sample if math.isfinite(sample) else 0.0
        si, sq = x, x
        for bi, bq in zip(self.branch_i, self.branch_q):
            si = bi.tick(si)
            sq = bq.tick(sq)
        aligned_i = self.delay_i
        self.delay_i = si
        out = aligned_i * math.cos(self.phase) - sq * math.sin(self.phase)
        self.phase = (self.phase + 2.0 * math.pi * self.shift_hz / self.fs) % (2.0 * math.pi)
        return max(-1.5, min(1.5, out))
