# SPDX-License-Identifier: GPL-3.0-or-later
"""RLE input replay tape, quantized FNV-1a determinism auditor, and frame percentile stats."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List, Optional, Tuple

FNV_OFFSET_64 = 14695981039346656037
FNV_PRIME_64 = 1099511628211
MASK64 = (1 << 64) - 1


def _mix64(h: int, v: int) -> int:
    u = v & MASK64
    for i in range(8):
        h ^= (u >> (i * 8)) & 0xFF
        h = (h * FNV_PRIME_64) & MASK64
    return h


class ReplayTape:
    def __init__(self, seed: int = 0xC0FFEE) -> None:
        self.seed = seed
        self.runs: List[List[int]] = []
        self.total_frames = 0

    def record(self, input_mask: int) -> None:
        m = input_mask & 0xFFFFFFFF
        if self.runs and self.runs[-1][0] == m:
            self.runs[-1][1] += 1
        else:
            self.runs.append([m, 1])
        self.total_frames += 1

    def sample(self, frame_index: int) -> Optional[int]:
        if frame_index < 0 or frame_index >= self.total_frames:
            return None
        cur = 0
        for mask, count in self.runs:
            if frame_index < cur + count:
                return mask
            cur += count
        return None

    def compression_ratio(self) -> float:
        return (self.total_frames * 4.0) / (len(self.runs) * 8.0) if self.runs else 1.0


@dataclass
class DeterminismAuditor:
    seed: int = 0xC0FFEE
    rolling_hash: int = 0

    def __post_init__(self) -> None:
        self.rolling_hash = _mix64(FNV_OFFSET_64, self.seed)

    def hash_step(self, tick: int, area_id: int, poodle_id: int, x: float, y: float, z: float, heading: float) -> int:
        q = lambda v: int(round(v * 1000.0)) if math.isfinite(v) else 0
        h = _mix64(self.rolling_hash, tick)
        h = _mix64(h, ((area_id & 0xFFFFFFFF) << 32) | (poodle_id & 0xFFFFFFFF))
        for val in (x, y, z, heading):
            h = _mix64(h, q(val))
        self.rolling_hash = h
        return h


def compute_percentiles(samples_ms: List[float]) -> Tuple[float, float, float]:
    if not samples_ms:
        return 0.0, 0.0, 0.0
    s = sorted(samples_ms)
    n = len(s)
    def pct(p: float) -> float:
        idx = p * (n - 1)
        lo = int(math.floor(idx))
        hi = min(lo + 1, n - 1)
        return s[lo] + (s[hi] - s[lo]) * (idx - lo)
    return pct(0.50), pct(0.95), pct(0.99)
