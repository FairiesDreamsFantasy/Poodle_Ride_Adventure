# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler, xoshiro256** PRNG & Resource Budgeter (Python 3)."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List


class SchedCategory(IntEnum):
    GENERAL = 0
    HOOFSTEP = 1
    JUMP_LANDING = 2
    ELEVATOR_CHIME = 3
    PORTAL_WARMUP = 4
    AMBIENT_CUE = 5


class RamPressureTier(IntEnum):
    OPTIMAL = 0
    MODERATE = 1
    ELEVATED = 2
    CRITICAL_IPADOS = 3


@dataclass(frozen=True)
class ScheduledEvent:
    event_id: int
    generation: int
    category: SchedCategory
    fire_time_sec: float
    payload_a: int
    payload_b: float


class FixedClock:
    def __init__(self, fixed_dt_sec: float = 1.0 / 60.0) -> None:
        self.fixed_dt_sec = fixed_dt_sec if (math.isfinite(fixed_dt_sec) and 0.001 <= fixed_dt_sec <= 0.1) else 1.0 / 60.0
        self.sim_time_sec = 0.0
        self.alpha = 0.0
        self.tick_count = 0
        self.paused = False
        self._accum = 0.0

    def set_paused(self, paused: bool) -> None:
        self.paused = paused
        if paused:
            self._accum = 0.0
            self.alpha = 0.0

    def advance(self, raw_dt_sec: float) -> int:
        if self.paused or not math.isfinite(raw_dt_sec) or raw_dt_sec <= 0.0:
            return 0
        self._accum += min(raw_dt_sec, 0.10)
        steps = 0
        while self._accum >= self.fixed_dt_sec and steps < 6:
            self._accum -= self.fixed_dt_sec
            self.sim_time_sec += self.fixed_dt_sec
            self.tick_count += 1
            steps += 1
        if self._accum > self.fixed_dt_sec:
            self._accum %= self.fixed_dt_sec
        self.alpha = max(0.0, min(1.0, self._accum / self.fixed_dt_sec))
        return steps


class EventTimeline:
    def __init__(self) -> None:
        self.now_sec = 0.0
        self.generation = 1
        self._next_id = 1
        self._events: List[ScheduledEvent] = []

    def schedule(self, cat: SchedCategory, delay_sec: float, payload_a: int = 0, payload_b: float = 0.0) -> int:
        if not math.isfinite(delay_sec):
            return 0
        eid = self._next_id
        self._next_id += 1
        self._events.append(ScheduledEvent(eid, self.generation, cat, self.now_sec + max(0.0, delay_sec), payload_a, payload_b))
        return eid

    def cancel_category(self, cat: SchedCategory) -> int:
        before = len(self._events)
        self._events = [e for e in self._events if e.category != cat]
        return before - len(self._events)

    def invalidate_all_on_pause_or_exit(self) -> int:
        self.generation += 1
        self._events.clear()
        return self.generation

    def advance_and_pop(self, dt_sec: float) -> List[ScheduledEvent]:
        if not math.isfinite(dt_sec) or dt_sec < 0.0:
            return []
        self.now_sec += dt_sec
        fired: List[ScheduledEvent] = []
        keep: List[ScheduledEvent] = []
        for e in self._events:
            if e.generation != self.generation:
                continue
            if e.fire_time_sec <= self.now_sec + 1e-12:
                fired.append(e)
            else:
                keep.append(e)
        self._events = keep
        fired.sort(key=lambda e: (e.fire_time_sec, e.event_id))
        return fired


class Xoshiro256SS:
    MASK64 = (1 << 64) - 1

    def __init__(self, seed: int = 0x517CC1B727220A95) -> None:
        sm = (seed or 0x517CC1B727220A95) & self.MASK64
        self.s = [0, 0, 0, 0]
        for i in range(4):
            sm = (sm + 0x9E3779B97F4A7C15) & self.MASK64
            z = sm
            z = ((z ^ (z >> 30)) * 0xBF58476D1CE4E5B9) & self.MASK64
            z = ((z ^ (z >> 27)) * 0x94D049BB133111EB) & self.MASK64
            self.s[i] = (z ^ (z >> 31)) & self.MASK64

    @classmethod
    def _rotl(cls, x: int, k: int) -> int:
        return ((x << k) | (x >> (64 - k))) & cls.MASK64

    def next_u64(self) -> int:
        res = (self._rotl((self.s[1] * 5) & self.MASK64, 7) * 9) & self.MASK64
        t = (self.s[1] << 17) & self.MASK64
        self.s[2] ^= self.s[0]
        self.s[3] ^= self.s[1]
        self.s[1] ^= self.s[2]
        self.s[0] ^= self.s[3]
        self.s[2] ^= t
        self.s[3] = self._rotl(self.s[3], 45)
        return res

    def next_unit(self) -> float:
        return (self.next_u64() >> 11) * (1.0 / 9007199254740992.0)

    def next_gaussian(self, mean: float = 0.0, stddev: float = 1.0) -> float:
        u1 = max(1e-12, self.next_unit())
        u2 = self.next_unit()
        return mean + math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * u2) * abs(stddev)
