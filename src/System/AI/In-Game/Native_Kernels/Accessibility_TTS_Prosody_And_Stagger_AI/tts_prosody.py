# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Optional

IPADOS_MIN_STAGGER_MS: float = 180.0
MAX_RETRIES: int = 3
BASE_WPM: float = 165.0


class SpeechMood(IntEnum):
    NEUTRAL = 0
    STORYBOOK = 1
    NAVIGATION = 2
    LANDMARK = 3
    URGENT = 4
    CELEBRATION = 5


class VerbosityProfile(IntEnum):
    CONCISE = 0
    BALANCED = 1
    DETAILED = 2


class SchedulerState(IntEnum):
    IDLE = 0
    SPEAKING = 1
    COOLDOWN = 2
    BACKOFF = 3


def _clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


@dataclass(frozen=True)
class ProsodyEnvelope:
    rate: float
    pitch: float
    volume: float
    pre_pause_ms: float
    post_pause_ms: float


@dataclass(frozen=True)
class UtteranceTiming:
    word_count: int
    clause_breaks: int
    sentence_breaks: int
    speech_ms: float
    pause_ms: float
    total_ms: float


class TtsProsodyScheduler:
    def __init__(
        self,
        verbosity: VerbosityProfile = VerbosityProfile.BALANCED,
        min_stagger_ms: float = IPADOS_MIN_STAGGER_MS,
    ) -> None:
        self.state: SchedulerState = SchedulerState.IDLE
        self.verbosity: VerbosityProfile = verbosity
        self.last_speak_ms: float = -1e9
        self.cooldown_until_ms: float = 0.0
        self.min_stagger_ms: float = max(min_stagger_ms, IPADOS_MIN_STAGGER_MS)
        self.retry_count: int = 0
        self.dispatched_count: int = 0
        self.dropped_count: int = 0

    @staticmethod
    def compute_prosody(mood: SpeechMood, user_rate_scale: float = 1.0) -> ProsodyEnvelope:
        scale = _clamp(user_rate_scale if user_rate_scale > 0.0 else 1.0, 0.70, 1.40)
        table = {
            SpeechMood.STORYBOOK: (0.92, 0.98, 0.96, 80.0, 220.0),
            SpeechMood.NAVIGATION: (1.08, 1.02, 1.00, 0.0, 90.0),
            SpeechMood.LANDMARK: (0.98, 1.05, 1.00, 40.0, 160.0),
            SpeechMood.URGENT: (1.18, 1.12, 1.00, 0.0, 60.0),
            SpeechMood.CELEBRATION: (1.04, 1.14, 1.00, 50.0, 180.0),
            SpeechMood.NEUTRAL: (1.00, 1.00, 1.00, 0.0, 120.0),
        }
        r, p, v, pre, post = table.get(mood, table[SpeechMood.NEUTRAL])
        return ProsodyEnvelope(
            rate=_clamp(r * scale, 0.75, 1.35),
            pitch=_clamp(p, 0.85, 1.20),
            volume=_clamp(v, 0.20, 1.00),
            pre_pause_ms=pre,
            post_pause_ms=post,
        )

    @staticmethod
    def estimate_timing(text: str, rate: float = 1.0) -> UtteranceTiming:
        if not text:
            return UtteranceTiming(0, 0, 0, 0.0, 0.0, 0.0)
        in_word = False
        words = clauses = sentences = 0
        pause_ms = 0.0
        for ch in text:
            if ch.isalnum() or ch == "'":
                if not in_word:
                    words += 1
                    in_word = True
            else:
                in_word = False
                if ch == ",":
                    clauses += 1
                    pause_ms += 140.0
                elif ch in ";:":
                    clauses += 1
                    pause_ms += 220.0
                elif ch in ".!?":
                    sentences += 1
                    pause_ms += 340.0
        clamped_rate = _clamp(rate if rate > 0.0 else 1.0, 0.50, 2.00)
        speech_ms = words * ((60000.0 / BASE_WPM) / clamped_rate)
        scaled_pause = pause_ms / math.sqrt(clamped_rate)
        return UtteranceTiming(words, clauses, sentences, speech_ms, scaled_pause, speech_ms + scaled_pause)

    @staticmethod
    def passes_verbosity(verbosity: VerbosityProfile, priority: int) -> bool:
        if verbosity == VerbosityProfile.CONCISE:
            return priority >= 3
        if verbosity == VerbosityProfile.BALANCED:
            return priority >= 2
        return True

    def can_dispatch(self, now_ms: float, is_urgent: bool = False) -> bool:
        if is_urgent:
            return (now_ms - self.last_speak_ms) >= (0.5 * self.min_stagger_ms)
        if self.state == SchedulerState.SPEAKING or now_ms < self.cooldown_until_ms:
            return False
        return (now_ms - self.last_speak_ms) >= self.min_stagger_ms

    def dispatch(self, now_ms: float, estimated_ms: float, is_urgent: bool = False) -> float:
        if not self.can_dispatch(now_ms, is_urgent):
            wait = max((self.last_speak_ms + self.min_stagger_ms) - now_ms, self.cooldown_until_ms - now_ms)
            return wait if wait > 0.0 else self.min_stagger_ms
        self.state = SchedulerState.SPEAKING
        self.last_speak_ms = now_ms
        self.cooldown_until_ms = now_ms + (estimated_ms if estimated_ms > 0.0 else 250.0) + self.min_stagger_ms
        self.retry_count = 0
        self.dispatched_count += 1
        return 0.0

    def on_complete(self, now_ms: float) -> None:
        self.state = SchedulerState.COOLDOWN
        self.cooldown_until_ms = now_ms + self.min_stagger_ms
        self.retry_count = 0

    def on_stall(self, now_ms: float) -> Optional[float]:
        if self.retry_count >= MAX_RETRIES:
            self.state = SchedulerState.IDLE
            self.retry_count = 0
            self.dropped_count += 1
            self.cooldown_until_ms = now_ms + self.min_stagger_ms
            return None
        backoff = self.min_stagger_ms * float(1 << self.retry_count)
        self.retry_count += 1
        self.state = SchedulerState.BACKOFF
        self.cooldown_until_ms = now_ms + backoff
        return backoff
