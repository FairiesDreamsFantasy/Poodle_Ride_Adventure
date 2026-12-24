# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Biquad EQ & Dynamics Analytical Model (Python 3)
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Tuple

ISO_BAND_HZ: Tuple[float, ...] = (
    31.5, 63.0, 125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0
)


class BiquadType(IntEnum):
    LOWPASS = 0
    HIGHPASS = 1
    BANDPASS_SKIRT = 2
    BANDPASS_PEAK = 3
    NOTCH = 4
    ALLPASS = 5
    PEAKING = 6
    LOWSHELF = 7
    HIGHSHELF = 8


@dataclass(frozen=True)
class BiquadCoeffs:
    b0: float
    b1: float
    b2: float
    a1: float
    a2: float


@dataclass(frozen=True)
class BodePoint:
    freq_hz: float
    mag_linear: float
    mag_db: float
    phase_rad: float


def _clamp(x: float, lo: float, hi: float) -> float:
    return lo if not math.isfinite(x) else max(lo, min(hi, x))


def db_to_linear(db: float) -> float:
    return 0.0 if not math.isfinite(db) else 10.0 ** (_clamp(db, -144.0, 48.0) / 20.0)


def linear_to_db(lin: float) -> float:
    return -140.0 if (not math.isfinite(lin) or lin <= 1.0e-7) else 20.0 * math.log10(lin)


def design_biquad(
    kind: BiquadType,
    sample_rate_hz: float,
    freq_hz: float,
    q_or_slope: float = 0.70710678,
    gain_db: float = 0.0,
) -> BiquadCoeffs:
    fs = _clamp(sample_rate_hz, 8000.0, 192000.0)
    f0 = _clamp(freq_hz, 10.0, fs * 0.485)
    q = _clamp(q_or_slope, 0.1, 40.0)
    gdb = _clamp(gain_db, -36.0, 36.0)

    w0 = 2.0 * math.pi * f0 / fs
    cosw = math.cos(w0)
    sinw = math.sin(w0)
    alpha = sinw / (2.0 * q)
    a = 10.0 ** (gdb / 40.0)

    if kind == BiquadType.LOWPASS:
        b0, b1, b2, a0, a1, a2 = (1 - cosw) * 0.5, 1 - cosw, (1 - cosw) * 0.5, 1 + alpha, -2 * cosw, 1 - alpha
    elif kind == BiquadType.HIGHPASS:
        b0, b1, b2, a0, a1, a2 = (1 + cosw) * 0.5, -(1 + cosw), (1 + cosw) * 0.5, 1 + alpha, -2 * cosw, 1 - alpha
    elif kind == BiquadType.BANDPASS_SKIRT:
        b0, b1, b2, a0, a1, a2 = sinw * 0.5, 0.0, -sinw * 0.5, 1 + alpha, -2 * cosw, 1 - alpha
    elif kind == BiquadType.BANDPASS_PEAK:
        b0, b1, b2, a0, a1, a2 = alpha, 0.0, -alpha, 1 + alpha, -2 * cosw, 1 - alpha
    elif kind == BiquadType.NOTCH:
        b0, b1, b2, a0, a1, a2 = 1.0, -2 * cosw, 1.0, 1 + alpha, -2 * cosw, 1 - alpha
    elif kind == BiquadType.ALLPASS:
        b0, b1, b2, a0, a1, a2 = 1 - alpha, -2 * cosw, 1 + alpha, 1 + alpha, -2 * cosw, 1 - alpha
    elif kind == BiquadType.PEAKING:
        b0, b1, b2, a0, a1, a2 = 1 + alpha * a, -2 * cosw, 1 - alpha * a, 1 + alpha / a, -2 * cosw, 1 - alpha / a
    elif kind == BiquadType.LOWSHELF:
        s = _clamp(q_or_slope, 0.1, 4.0)
        beta = sinw * 0.5 * math.sqrt((a + 1.0 / a) * (1.0 / s - 1.0) + 2.0)
        k = 2.0 * math.sqrt(a) * beta
        b0 = a * ((a + 1) - (a - 1) * cosw + k)
        b1 = 2 * a * ((a - 1) - (a + 1) * cosw)
        b2 = a * ((a + 1) - (a - 1) * cosw - k)
        a0 = (a + 1) + (a - 1) * cosw + k
        a1 = -2 * ((a - 1) + (a + 1) * cosw)
        a2 = (a + 1) + (a - 1) * cosw - k
    else:
        s = _clamp(q_or_slope, 0.1, 4.0)
        beta = sinw * 0.5 * math.sqrt((a + 1.0 / a) * (1.0 / s - 1.0) + 2.0)
        k = 2.0 * math.sqrt(a) * beta
        b0 = a * ((a + 1) + (a - 1) * cosw + k)
        b1 = -2 * a * ((a - 1) + (a + 1) * cosw)
        b2 = a * ((a + 1) + (a - 1) * cosw - k)
        a0 = (a + 1) - (a - 1) * cosw + k
        a1 = 2 * ((a - 1) - (a + 1) * cosw)
        a2 = (a + 1) - (a - 1) * cosw - k

    if abs(a0) < 1.0e-12 or not math.isfinite(a0):
        return BiquadCoeffs(1.0, 0.0, 0.0, 0.0, 0.0)
    return BiquadCoeffs(b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0)


def bode_response(c: BiquadCoeffs, sample_rate_hz: float, freq_hz: float) -> BodePoint:
    fs = _clamp(sample_rate_hz, 8000.0, 192000.0)
    f = _clamp(freq_hz, 1.0, fs * 0.499)
    w = 2.0 * math.pi * f / fs
    n_re = c.b0 + c.b1 * math.cos(w) + c.b2 * math.cos(2.0 * w)
    n_im = -(c.b1 * math.sin(w) + c.b2 * math.sin(2.0 * w))
    d_re = 1.0 + c.a1 * math.cos(w) + c.a2 * math.cos(2.0 * w)
    d_im = -(c.a1 * math.sin(w) + c.a2 * math.sin(2.0 * w))
    d_sq = max(d_re * d_re + d_im * d_im, 1.0e-18)
    h_re = (n_re * d_re + n_im * d_im) / d_sq
    h_im = (n_im * d_re - n_re * d_im) / d_sq
    mag = math.hypot(h_re, h_im)
    return BodePoint(f, mag, linear_to_db(mag), math.atan2(h_im, h_re))


def soft_knee_gain_reduction_db(in_db: float, thresh_db: float, ratio: float, knee_db: float) -> float:
    r = _clamp(ratio, 1.0, 100.0)
    k = _clamp(knee_db, 0.0, 24.0)
    over = in_db - _clamp(thresh_db, -60.0, 0.0)
    slope = 1.0 - 1.0 / r
    if k <= 0.001:
        return 0.0 if over <= 0.0 else over * slope
    half = 0.5 * k
    if over <= -half:
        return 0.0
    if over >= half:
        return over * slope
    x = over + half
    return (slope * x * x) / (2.0 * k)


class BiquadFilter:
    def __init__(self, coeffs: BiquadCoeffs) -> None:
        self.coeffs = coeffs
        self.z1 = 0.0
        self.z2 = 0.0

    def process_sample(self, x: float) -> float:
        s = x if math.isfinite(x) else 0.0
        y = self.coeffs.b0 * s + self.z1
        nz1 = self.coeffs.b1 * s - self.coeffs.a1 * y + self.z2
        nz2 = self.coeffs.b2 * s - self.coeffs.a2 * y
        self.z1 = 0.0 if (not math.isfinite(nz1) or abs(nz1) < 1.0e-24) else nz1
        self.z2 = 0.0 if (not math.isfinite(nz2) or abs(nz2) < 1.0e-24) else nz2
        return 0.0 if (not math.isfinite(y) or abs(y) < 1.0e-24) else y

    def process_block(self, samples: List[float]) -> List[float]:
        return [self.process_sample(s) for s in samples]
