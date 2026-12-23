# SPDX-License-Identifier: GPL-3.0-or-later
"""Accessibility ARIA Scheduler, 8-Way Compass Hysteresis & iPadOS 180ms Speech Stagger."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Dict, List, Optional, Tuple

MAX_QUEUE: int = 32
IPADOS_MIN_STAGGER_MS: float = 180.0
MIN_TOUCH_TARGET_PX: float = 44.0


class AriaPoliteness(IntEnum):
    POLITE = 0
    ASSERTIVE = 1
    EMERGENCY = 2


class CompassSector(IntEnum):
    N = 0
    NE = 1
    E = 2
    SE = 3
    S = 4
    SW = 5
    W = 6
    NW = 7


@dataclass(frozen=True)
class AriaUtterance:
    semantic_hash: int
    category_id: int
    politeness: AriaPoliteness
    queued_at_ms: float
    estimated_duration_ms: float
    char_count: int


@dataclass(frozen=True)
class ContrastAudit:
    ratio: float
    passes_aa_normal: bool
    passes_aa_large: bool
    passes_aaa_normal: bool


def fnv1a64(data: bytes) -> int:
    h = 14695981039346656037
    for b in data:
        h ^= b
        h = (h * 1099511628211) & 0xFFFFFFFFFFFFFFFF
    return h


class AriaScheduler:
    def __init__(self, dedup_cooldown_ms: float = 1800.0, min_stagger_ms: float = IPADOS_MIN_STAGGER_MS) -> None:
        self.cooldown_ms = dedup_cooldown_ms if math.isfinite(dedup_cooldown_ms) and dedup_cooldown_ms >= 0.0 else 1800.0
        self.min_stagger_ms = min_stagger_ms if math.isfinite(min_stagger_ms) and min_stagger_ms >= IPADOS_MIN_STAGGER_MS else IPADOS_MIN_STAGGER_MS
        self.queue: List[AriaUtterance] = []
        self.recent: Dict[int, float] = {}
        self.next_allowed_ms: float = 0.0
        self.suppressed_duplicates: int = 0

    def _is_duplicate(self, semantic_hash: int, now_ms: float) -> bool:
        last = self.recent.get(semantic_hash)
        if last is not None and (now_ms - last) < self.cooldown_ms:
            return True
        return any(u.semantic_hash == semantic_hash for u in self.queue)

    def enqueue(
        self,
        semantic_hash: int,
        category_id: int,
        politeness: AriaPoliteness,
        now_ms: float,
        est_duration_ms: float,
        char_count: int,
    ) -> bool:
        if not math.isfinite(now_ms):
            return False
        if politeness != AriaPoliteness.EMERGENCY and self._is_duplicate(semantic_hash, now_ms):
            self.suppressed_duplicates += 1
            return False
        if politeness == AriaPoliteness.EMERGENCY:
            self.queue.clear()
        if len(self.queue) >= MAX_QUEUE:
            drop_idx = min(range(len(self.queue)), key=lambda i: int(self.queue[i].politeness))
            if self.queue[drop_idx].politeness > politeness:
                return False
            self.queue.pop(drop_idx)

        safe_est = est_duration_ms if math.isfinite(est_duration_ms) and est_duration_ms > 50.0 else 450.0
        item = AriaUtterance(semantic_hash, category_id, politeness, now_ms, safe_est, char_count)
        pos = len(self.queue)
        while pos > 0 and self.queue[pos - 1].politeness < politeness:
            pos -= 1
        self.queue.insert(pos, item)
        return True

    def poll_next(self, now_ms: float) -> Optional[AriaUtterance]:
        if not self.queue or not math.isfinite(now_ms):
            return None
        if self.queue[0].politeness != AriaPoliteness.EMERGENCY and now_ms < self.next_allowed_ms:
            return None
        nxt = self.queue.pop(0)
        self.recent[nxt.semantic_hash] = now_ms
        self.next_allowed_ms = now_ms + self.min_stagger_ms
        return nxt

    def cancel_all(self) -> None:
        self.queue.clear()


class CompassHysteresis:
    def __init__(self, hysteresis_deg: float = 4.0) -> None:
        self.hysteresis_deg = max(0.0, min(15.0, hysteresis_deg if math.isfinite(hysteresis_deg) else 4.0))
        self.current: CompassSector = CompassSector.N
        self.initialized: bool = False

    def update(self, heading_deg: float) -> Optional[CompassSector]:
        if not math.isfinite(heading_deg):
            return None
        deg = heading_deg % 360.0
        raw = CompassSector(int(math.floor((deg + 22.5) / 45.0)) & 7)
        if not self.initialized:
            self.current = raw
            self.initialized = True
            return self.current
        center = int(self.current) * 45.0
        delta = ((deg - center + 540.0) % 360.0) - 180.0
        if abs(delta) <= 22.5 + self.hysteresis_deg:
            return None
        if raw != self.current:
            self.current = raw
            return self.current
        return None


def estimate_speech_ms(char_count: int, comma_count: int, sentence_stops: int, speech_rate: float = 1.0) -> float:
    rate = speech_rate if math.isfinite(speech_rate) and 0.4 <= speech_rate <= 3.0 else 1.0
    total = (char_count * 62.0) / rate + (comma_count * 160.0 + sentence_stops * 320.0) / math.sqrt(rate)
    return max(IPADOS_MIN_STAGGER_MS, total)


def _srgb_linear(c: int) -> float:
    s = max(0, min(255, c)) / 255.0
    return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4


def audit_contrast(bg: Tuple[int, int, int], fg: Tuple[int, int, int]) -> ContrastAudit:
    l1 = 0.2126 * _srgb_linear(bg[0]) + 0.7152 * _srgb_linear(bg[1]) + 0.0722 * _srgb_linear(bg[2])
    l2 = 0.2126 * _srgb_linear(fg[0]) + 0.7152 * _srgb_linear(fg[1]) + 0.0722 * _srgb_linear(fg[2])
    ratio = (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
    return ContrastAudit(ratio, ratio >= 4.5, ratio >= 3.0, ratio >= 7.0)


def touch_target_accessible(width_px: float, height_px: float) -> bool:
    return math.isfinite(width_px) and math.isfinite(height_px) and width_px >= MIN_TOUCH_TARGET_PX and height_px >= MIN_TOUCH_TARGET_PX
