# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Surround Ambisonics & Radix-2 FFT Model (Python 3)
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Sequence, Tuple


class WindowType(IntEnum):
    RECTANGULAR = 0
    HANN = 1
    HAMMING = 2
    BLACKMAN_HARRIS = 3
    FLAT_TOP = 4


@dataclass(frozen=True)
class FoaFrame:
    w: float
    y: float
    z: float
    x: float


def window_coeff(kind: WindowType, index: int, length: int) -> float:
    if length <= 1 or index < 0 or index >= length:
        return 1.0
    p = 2.0 * math.pi * index / (length - 1)
    if kind == WindowType.HANN:
        return 0.5 - 0.5 * math.cos(p)
    if kind == WindowType.HAMMING:
        return 0.54 - 0.46 * math.cos(p)
    if kind == WindowType.BLACKMAN_HARRIS:
        return 0.35875 - 0.48829 * math.cos(p) + 0.14128 * math.cos(2.0 * p) - 0.01168 * math.cos(3.0 * p)
    if kind == WindowType.FLAT_TOP:
        return (
            0.21557895
            - 0.41663158 * math.cos(p)
            + 0.277263158 * math.cos(2.0 * p)
            - 0.083578947 * math.cos(3.0 * p)
            + 0.006947368 * math.cos(4.0 * p)
        )
    return 1.0


def fft_radix2(samples: Sequence[complex], inverse: bool = False) -> List[complex]:
    n = len(samples)
    if n < 2 or (n & (n - 1)) != 0 or n > 4096:
        raise ValueError("FFT size must be a power of two in [2, 4096]")
    buf = list(samples)
    j = 0
    for i in range(1, n):
        bit = n >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            buf[i], buf[j] = buf[j], buf[i]

    sign = 1.0 if inverse else -1.0
    length = 2
    while length <= n:
        ang = sign * (2.0 * math.pi / length)
        wlen = complex(math.cos(ang), math.sin(ang))
        half = length >> 1
        for i in range(0, n, length):
            w = 1.0 + 0.0j
            for k in range(half):
                u = buf[i + k]
                v = buf[i + k + half] * w
                buf[i + k] = u + v
                buf[i + k + half] = u - v
                w *= wlen
        length <<= 1

    if inverse:
        inv_n = 1.0 / n
        buf = [c * inv_n for c in buf]
    return buf


def encode_foa(mono: float, azimuth_rad: float, elevation_rad: float) -> FoaFrame:
    s = mono if math.isfinite(mono) else 0.0
    el = max(-0.5 * math.pi, min(0.5 * math.pi, elevation_rad))
    cos_el = math.cos(el)
    return FoaFrame(s, s * math.sin(azimuth_rad) * cos_el, s * math.sin(el), s * math.cos(azimuth_rad) * cos_el)


def rotate_foa(frame: FoaFrame, yaw: float, pitch: float, roll: float) -> FoaFrame:
    cy, sy = math.cos(yaw), math.sin(yaw)
    cp, sp = math.cos(pitch), math.sin(pitch)
    cr, sr = math.cos(roll), math.sin(roll)

    x1 = frame.x
    y1 = frame.y * cr - frame.z * sr
    z1 = frame.y * sr + frame.z * cr

    x2 = x1 * cp + z1 * sp
    y2 = y1
    z2 = -x1 * sp + z1 * cp

    return FoaFrame(frame.w, x2 * sy + y2 * cy, z2, x2 * cy - y2 * sy)


def decode_foa_ring(frame: FoaFrame, speaker_az_rad: Sequence[float], max_re: float = 0.70710678) -> Tuple[float, ...]:
    if not speaker_az_rad:
        return ()
    norm = 1.0 / len(speaker_az_rad)
    w_re = max(0.2, min(1.0, max_re))
    return tuple(
        max(-2.0, min(2.0, norm * (frame.w + 2.0 * w_re * (frame.x * math.cos(az) + frame.y * math.sin(az)))))
        for az in speaker_az_rad
    )
