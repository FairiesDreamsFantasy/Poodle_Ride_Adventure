# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Audio Ring Buffer, Resampler & Prosody Model (Python 3)
"""

from __future__ import annotations

from dataclasses import dataclass
import math
from typing import List, Optional, Tuple

RING_CAPACITY: int = 4096
RING_MASK: int = RING_CAPACITY - 1


class StereoSpscRing:
    def __init__(self) -> None:
        self.left: List[float] = [0.0] * RING_CAPACITY
        self.right: List[float] = [0.0] * RING_CAPACITY
        self.write_idx: int = 0
        self.read_idx: int = 0
        self.overruns: int = 0
        self.underruns: int = 0

    def available_read(self) -> int:
        return self.write_idx - self.read_idx

    def available_write(self) -> int:
        return RING_CAPACITY - self.available_read()

    def push(self, left: List[float], right: List[float]) -> int:
        req = min(len(left), len(right))
        avail = self.available_write()
        n = min(req, avail)
        if req > avail:
            self.overruns += req - avail
        for i in range(n):
            slot = (self.write_idx + i) & RING_MASK
            self.left[slot] = left[i] if math.isfinite(left[i]) else 0.0
            self.right[slot] = right[i] if math.isfinite(right[i]) else 0.0
        self.write_idx += n
        return n

    def pop(self, frames: int) -> Tuple[List[float], List[float], int]:
        avail = self.available_read()
        n = min(frames, avail)
        if frames > avail:
            self.underruns += frames - avail
        out_l = [0.0] * frames
        out_r = [0.0] * frames
        for i in range(n):
            slot = (self.read_idx + i) & RING_MASK
            out_l[i] = self.left[slot]
            out_r[i] = self.right[slot]
        self.read_idx += n
        return out_l, out_r, n


def blackman_sinc(x: float, half_taps: int = 6) -> float:
    if half_taps <= 0:
        return 0.0
    ax = abs(x)
    if ax >= half_taps:
        return 0.0
    sinc = 1.0 if ax < 1.0e-8 else math.sin(math.pi * x) / (math.pi * x)
    ratio = x / half_taps
    win = 0.42 + 0.50 * math.cos(math.pi * ratio) + 0.08 * math.cos(2.0 * math.pi * ratio)
    return sinc * win


def resample_mono(samples: List[float], in_rate_hz: float, out_rate_hz: float) -> List[float]:
    if not samples or in_rate_hz <= 0.0 or out_rate_hz <= 0.0:
        return []
    step = in_rate_hz / out_rate_hz
    target = int(math.floor(len(samples) / step))
    half_taps = 6
    cutoff_scale = (1.0 / step) if step > 1.0 else 1.0
    out: List[float] = []
    for o in range(target):
        pos = o * step
        center = int(math.floor(pos))
        acc = 0.0
        norm = 0.0
        for k in range(-half_taps + 1, half_taps + 1):
            idx = center + k
            if 0 <= idx < len(samples):
                w = blackman_sinc((pos - idx) * cutoff_scale, half_taps)
                acc += samples[idx] * w
                norm += w
        val = (acc / norm) if abs(norm) > 1.0e-8 else 0.0
        out.append(max(-1.0, min(1.0, val)))
    return out


def fnv1a_64(text: str) -> int:
    h = 14695981039346656037
    for b in text.encode("utf-8"):
        h ^= b
        h = (h * 1099511628211) & 0xFFFFFFFFFFFFFFFF
    return h


@dataclass(frozen=True)
class TtsUtterance:
    text_hash: int
    priority: int
    scheduled_ms: float
    duration_est_ms: float
    interrupt_current: bool


class IpadosTtsScheduler:
    def __init__(self, ipados_safe_mode: bool = True) -> None:
        self.min_stagger_ms = 180.0 if ipados_safe_mode else 45.0
        self.dedup_window_ms = 650.0
        self.last_dispatch_ms = -10000.0
        self.last_spoken_ms = -10000.0
        self.last_spoken_hash = 0
        self.queue: List[TtsUtterance] = []

    def enqueue(self, text: str, priority: int, interrupt: bool, now_ms: float) -> bool:
        if not text:
            return False
        h = fnv1a_64(text)
        if h == self.last_spoken_hash and (now_ms - self.last_spoken_ms) < self.dedup_window_ms:
            return False
        if any(u.text_hash == h for u in self.queue):
            return False
        if interrupt:
            self.queue.clear()
        if len(self.queue) >= 32:
            return False
        est = max(260.0, min(9000.0, len(text) * 62.0))
        entry = TtsUtterance(h, priority, now_ms, est, interrupt)
        pos = next((i for i, u in enumerate(self.queue) if u.priority < priority), len(self.queue))
        self.queue.insert(pos, entry)
        return True

    def poll_next(self, now_ms: float) -> Optional[TtsUtterance]:
        if not self.queue or (now_ms - self.last_dispatch_ms) < self.min_stagger_ms:
            return None
        nxt = self.queue.pop(0)
        self.last_dispatch_ms = now_ms
        self.last_spoken_hash = nxt.text_hash
        self.last_spoken_ms = now_ms
        return nxt
