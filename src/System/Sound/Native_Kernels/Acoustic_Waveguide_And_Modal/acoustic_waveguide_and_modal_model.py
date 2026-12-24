# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Model (Python 3)
"""

from __future__ import annotations

import math
from typing import List

FDTD_DIM: int = 16


def thiran_allpass_coeff(frac: float) -> float:
    return max(-0.95, min(0.95, (1.0 - frac) / (1.0 + frac)))


def kelly_lochbaum_reflection(area_left: float, area_right: float) -> float:
    a1 = max(1.0e-6, min(100.0, area_left))
    a2 = max(1.0e-6, min(100.0, area_right))
    return max(-0.995, min(0.995, (a1 - a2) / (a1 + a2)))


def is_fdtd_cfl_stable(courant_lambda: float) -> bool:
    return math.isfinite(courant_lambda) and 0.0 < courant_lambda <= (1.0 / math.sqrt(2.0))


class WaveguideString:
    def __init__(self, sample_rate_hz: float, freq_hz: float, damping: float = 0.996, brightness: float = 0.65) -> None:
        self.fs = max(8000.0, min(192000.0, sample_rate_hz))
        f = max(27.5, min(self.fs * 0.25, freq_hz))
        total = max(2.0, min(4092.0, (self.fs / f) - 0.5))
        self.delay_int = int(math.floor(total))
        frac = total - self.delay_int
        if frac < 0.15 and self.delay_int > 2:
            self.delay_int -= 1
            frac += 1.0
        self.damping = max(0.90, min(0.9995, damping))
        self.brightness = max(0.05, min(0.98, brightness))
        self.allpass_c = thiran_allpass_coeff(frac)
        self.buf: List[float] = [0.0] * 4096
        self.write_idx = 0
        self.ap_x1 = 0.0
        self.ap_y1 = 0.0
        self.lp_state = 0.0

    def pluck(self, amplitude: float = 0.8, pick_pos: float = 0.28, seed: int = 0x2026BEEF) -> None:
        rng = seed & 0xFFFFFFFF
        amp = max(0.01, min(1.0, amplitude))
        pick_delay = max(1, min(self.delay_int - 1, int(max(0.08, min(0.92, pick_pos)) * self.delay_int)))
        raw: List[float] = []
        for _ in range(self.delay_int):
            rng = (rng * 1664525 + 1013904223) & 0xFFFFFFFF
            raw.append((((rng >> 8) / 8388608.0) - 1.0) * amp)
        mean = sum(raw) / max(1, len(raw))
        for i in range(self.delay_int):
            v = raw[i] - mean
            if i >= pick_delay:
                v -= 0.72 * (raw[i - pick_delay] - mean)
            self.buf[(self.write_idx + i) & 4095] = max(-1.0, min(1.0, v))
        self.ap_x1 = self.ap_y1 = self.lp_state = 0.0

    def tick(self) -> float:
        delayed = self.buf[(self.write_idx - self.delay_int) & 4095]
        lp = self.damping * (self.brightness * delayed + (1.0 - self.brightness) * self.lp_state)
        self.lp_state = delayed
        y = self.allpass_c * lp + self.ap_x1 - self.allpass_c * self.ap_y1
        if not math.isfinite(y) or abs(y) < 1.0e-24:
            y = 0.0
        self.ap_x1, self.ap_y1 = lp, y
        self.buf[self.write_idx] = max(-1.5, min(1.5, y))
        self.write_idx = (self.write_idx + 1) & 4095
        return y


class FdtdMembrane:
    def __init__(self, sample_rate_hz: float, wave_speed_mps: float, grid_spacing_m: float, damping_sigma: float) -> None:
        fs = max(8000.0, min(192000.0, sample_rate_hz))
        c = max(10.0, min(1500.0, wave_speed_mps))
        dx = max(0.005, min(1.0, grid_spacing_m))
        self.courant_lambda = max(0.02, min(0.68, (c / fs) / dx))
        self.sigma = max(0.0001, min(0.25, damping_sigma))
        self.curr: List[float] = [0.0] * (FDTD_DIM * FDTD_DIM)
        self.prev: List[float] = [0.0] * (FDTD_DIM * FDTD_DIM)

    def strike(self, gx: int, gy: int, amplitude: float = 0.85, radius: float = 1.8) -> None:
        amp = max(-1.0, min(1.0, amplitude))
        inv = 1.0 / (2.0 * max(0.75, min(6.0, radius)) ** 2)
        for y in range(1, FDTD_DIM - 1):
            for x in range(1, FDTD_DIM - 1):
                idx = y * FDTD_DIM + x
                val = self.curr[idx] + amp * math.exp(-((x - gx) ** 2 + (y - gy) ** 2) * inv)
                self.curr[idx] = max(-1.5, min(1.5, val))

    def step_and_sample(self, listen_x: int, listen_y: int) -> float:
        lam2 = self.courant_lambda * self.courant_lambda
        inv_den = 1.0 / (1.0 + self.sigma)
        nxt = [0.0] * (FDTD_DIM * FDTD_DIM)
        for y in range(1, FDTD_DIM - 1):
            for x in range(1, FDTD_DIM - 1):
                i = y * FDTD_DIM + x
                lap = self.curr[i - 1] + self.curr[i + 1] + self.curr[i - FDTD_DIM] + self.curr[i + FDTD_DIM] - 4.0 * self.curr[i]
                u = inv_den * (2.0 * self.curr[i] - (1.0 - self.sigma) * self.prev[i] + lam2 * lap)
                nxt[i] = 0.0 if (not math.isfinite(u) or abs(u) < 1.0e-24) else max(-2.0, min(2.0, u))
        self.prev, self.curr = self.curr, nxt
        return self.curr[max(0, min(FDTD_DIM - 1, listen_y)) * FDTD_DIM + max(0, min(FDTD_DIM - 1, listen_x))]
