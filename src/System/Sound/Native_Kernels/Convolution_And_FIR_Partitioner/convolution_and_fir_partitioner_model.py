# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — FIR Partitioned Convolution & Image-Source IR Model (Python 3)
"""

from __future__ import annotations

from dataclasses import dataclass
import math
from typing import List, Tuple

SPEED_OF_SOUND_MPS: float = 343.2


def bessel_i0(x: float) -> float:
    total = 1.0
    term = 1.0
    half_x = 0.5 * x
    for k in range(1, 26):
        r = half_x / k
        term *= r * r
        total += term
        if term < 1.0e-12 * total:
            break
    return total


def kaiser_beta(stopband_db: float) -> float:
    a = max(10.0, min(120.0, stopband_db))
    if a > 50.0:
        return 0.1102 * (a - 8.7)
    if a >= 21.0:
        return 0.5842 * ((a - 21.0) ** 0.4) + 0.07886 * (a - 21.0)
    return 0.0


def design_kaiser_lowpass(tap_count: int, sample_rate_hz: float, cutoff_hz: float, stopband_db: float = 60.0) -> List[float]:
    n = max(3, min(511, tap_count))
    if n % 2 == 0:
        n -= 1
    fs = max(8000.0, min(192000.0, sample_rate_hz))
    fc = max(20.0, min(fs * 0.48, cutoff_hz)) / fs
    beta = kaiser_beta(stopband_db)
    inv_i0 = 1.0 / bessel_i0(beta)
    half = 0.5 * (n - 1)
    h: List[float] = []
    for i in range(n):
        m = i - half
        sinc = (2.0 * fc) if abs(m) < 1.0e-9 else (math.sin(2.0 * math.pi * fc * m) / (math.pi * m))
        norm = m / half
        arg = 1.0 - norm * norm
        win = (bessel_i0(beta * math.sqrt(arg)) * inv_i0) if arg > 0.0 else inv_i0
        h.append(sinc * win)
    s = sum(h)
    return [v / s for v in h] if abs(s) > 1.0e-9 else h


@dataclass(frozen=True)
class IsmTap:
    delay_s: float
    amplitude: float
    order: int


def compute_ism_reflections(
    dims_m: Tuple[float, float, float],
    absorptions: Tuple[float, float, float, float, float, float],
    src: Tuple[float, float, float],
    dst: Tuple[float, float, float],
    max_order: int = 2,
) -> List[IsmTap]:
    lx, ly, lz = (max(2.0, min(120.0, dims_m[0])), max(2.0, min(120.0, dims_m[1])), max(2.0, min(40.0, dims_m[2])))
    order = max(0, min(3, max_order))
    refl = [math.sqrt(max(0.01, min(0.99, 1.0 - max(0.01, min(0.99, a))))) for a in absorptions]
    taps: List[IsmTap] = []
    for nx in range(-order, order + 1):
        for ny in range(-order, order + 1):
            for nz in range(-order, order + 1):
                ord_v = abs(nx) + abs(ny) + abs(nz)
                if ord_v > order:
                    continue
                ix = ((nx + 1) * lx - src[0]) if (nx & 1) else (nx * lx + src[0])
                iy = ((ny + 1) * ly - src[1]) if (ny & 1) else (ny * ly + src[1])
                iz = ((nz + 1) * lz - src[2]) if (nz & 1) else (nz * lz + src[2])
                dist = max(0.25, math.sqrt((ix - dst[0]) ** 2 + (iy - dst[1]) ** 2 + (iz - dst[2]) ** 2))
                bx0 = abs(nx - (1 if nx > 0 else 0)) // 2 + (1 if nx < 0 else 0)
                by0 = abs(ny - (1 if ny > 0 else 0)) // 2 + (1 if ny < 0 else 0)
                bz0 = abs(nz - (1 if nz > 0 else 0)) // 2 + (1 if nz < 0 else 0)
                gain = (
                    (refl[0] ** bx0) * (refl[1] ** (abs(nx) - bx0))
                    * (refl[2] ** by0) * (refl[3] ** (abs(ny) - by0))
                    * (refl[4] ** bz0) * (refl[5] ** (abs(nz) - bz0))
                    / dist
                )
                taps.append(IsmTap(dist / SPEED_OF_SOUND_MPS, max(0.0, min(2.0, gain)), ord_v))
    return taps


def plan_partitioning(ir_length: int, block_size: int) -> Tuple[int, int, float]:
    b = max(32, block_size)
    fft_n = 2
    while fft_n < b * 2:
        fft_n <<= 1
    parts = max(1, (ir_length + b - 1) // b)
    macs = ((2.0 * fft_n * math.log2(fft_n)) + (4.0 * parts * fft_n)) / b
    return parts, fft_n, macs
