# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (Python 3)."""

from collections import deque
from dataclasses import dataclass, field
from enum import IntEnum
import math
from typing import List, Optional, Tuple

MAX_BUSES = 32
MAX_VOICES = 64


class BusId(IntEnum):
    MASTER = 0
    POODLE_VOCALS = 1
    HOOFSTEPS = 2
    JUMP_LANDINGS = 3
    ENVIRONMENT_REVERB = 4
    AMBIENCE = 5
    BGM = 6
    UI_TTS = 7
    BABYLONIAN_ISOLATED = 8


def sanitize(x: float) -> float:
    if not math.isfinite(x) or abs(x) < 1e-24:
        return 0.0
    return x


def db_to_linear(db: float) -> float:
    if not math.isfinite(db) or db <= -144.0:
        return 0.0
    return 10.0 ** (max(-144.0, min(36.0, db)) / 20.0)


def linear_to_db(lin: float) -> float:
    if not math.isfinite(lin) or lin <= 1e-7:
        return -140.0
    return 20.0 * math.log10(lin)


def time_const_coeff(time_sec: float, sample_rate: float) -> float:
    sr = max(8000.0, min(192000.0, sample_rate))
    if not math.isfinite(time_sec) or time_sec <= 1e-6:
        return 1.0
    return 1.0 - math.exp(-1.0 / (time_sec * sr))


def equal_power_pan(pan: float) -> Tuple[float, float]:
    p = max(-1.0, min(1.0, sanitize(pan)))
    theta = (p + 1.0) * (math.pi * 0.25)
    return math.cos(theta), math.sin(theta)


def equal_power_crossfade(xfade: float) -> Tuple[float, float]:
    x = max(0.0, min(1.0, sanitize(xfade)))
    theta = x * (math.pi * 0.5)
    return math.cos(theta), math.sin(theta)


def soft_clip_tanh(x: float, drive: float) -> float:
    c = sanitize(x)
    d = max(0.25, min(12.0, sanitize(drive)))
    norm = math.tanh(d)
    return c if abs(norm) < 1e-9 else math.tanh(c * d) / norm


@dataclass
class SmoothParam:
    current: float
    target: float
    coeff: float
    min_val: float
    max_val: float

    @classmethod
    def create(cls, initial: float, time_sec: float, sr: float, lo: float, hi: float) -> "SmoothParam":
        v = max(lo, min(hi, sanitize(initial)))
        return cls(v, v, time_const_coeff(time_sec, sr), lo, hi)

    def set_target(self, value: float) -> None:
        self.target = max(self.min_val, min(self.max_val, sanitize(value)))

    def step(self) -> float:
        delta = self.target - self.current
        if abs(delta) < 1e-12:
            self.current = self.target
        else:
            self.current += delta * self.coeff
        return sanitize(self.current)


@dataclass
class BusSend:
    target_bus: int
    gain: float
    pre_fader: bool = False


@dataclass
class BusMeter:
    attack_coeff: float
    release_coeff: float
    peak_l: float = 0.0
    peak_r: float = 0.0
    rms_sq_l: float = 0.0
    rms_sq_r: float = 0.0
    clip_samples: int = 0

    def update(self, l: float, r: float) -> None:
        al, ar = abs(l), abs(r)
        if al > 1.0 or ar > 1.0:
            self.clip_samples += 1
        cl = self.attack_coeff if al > self.peak_l else self.release_coeff
        cr = self.attack_coeff if ar > self.peak_r else self.release_coeff
        self.peak_l = sanitize(self.peak_l + (al - self.peak_l) * cl)
        self.peak_r = sanitize(self.peak_r + (ar - self.peak_r) * cr)
        self.rms_sq_l = sanitize(self.rms_sq_l + (l * l - self.rms_sq_l) * self.release_coeff)
        self.rms_sq_r = sanitize(self.rms_sq_r + (r * r - self.rms_sq_r) * self.release_coeff)

    def read_db(self) -> Tuple[float, float, float, float]:
        return (
            linear_to_db(self.peak_l),
            linear_to_db(self.peak_r),
            linear_to_db(math.sqrt(max(0.0, self.rms_sq_l))),
            linear_to_db(math.sqrt(max(0.0, self.rms_sq_r))),
        )


@dataclass
class BusNode:
    fader_gain: SmoothParam
    pan: SmoothParam
    meter: BusMeter
    active: bool = False
    muted: bool = False
    solo: bool = False
    parent_bus: Optional[int] = None
    soft_clip_enabled: bool = False
    soft_clip_drive: float = 1.5
    sends: List[BusSend] = field(default_factory=list)
    accum_l: float = 0.0
    accum_r: float = 0.0
    out_l: float = 0.0
    out_r: float = 0.0


@dataclass
class VoiceSlot:
    voice_id: int = 0
    active: bool = False
    bus_id: int = 0
    priority: int = 0
    age_sec: float = 0.0
    rms_level: float = 0.0
    is_protected_crafted: bool = False


class AudioGraphMixer:
    def __init__(self, sample_rate: float = 48000.0, max_voices: int = 24) -> None:
        self.sample_rate = max(8000.0, min(192000.0, sample_rate))
        self.max_voices = max(4, min(MAX_VOICES, max_voices))
        self.buses = [
            BusNode(
                fader_gain=SmoothParam.create(1.0, 0.010, self.sample_rate, 0.0, 8.0),
                pan=SmoothParam.create(0.0, 0.010, self.sample_rate, -1.0, 1.0),
                meter=BusMeter(
                    time_const_coeff(0.002, self.sample_rate),
                    time_const_coeff(0.250, self.sample_rate),
                ),
            )
            for _ in range(MAX_BUSES)
        ]
        self.buses[0].active = True
        self.buses[0].soft_clip_enabled = True
        self.buses[0].soft_clip_drive = 1.25
        for i in range(1, int(BusId.BABYLONIAN_ISOLATED) + 1):
            self.buses[i].active = True
            self.buses[i].parent_bus = 0
        self.topo_order: List[int] = []
        self.voices = [VoiceSlot() for _ in range(MAX_VOICES)]
        self.rebuild_topology()

    def add_send(self, src_bus: int, dst_bus: int, gain_db: float, pre_fader: bool = False) -> bool:
        if not (0 <= src_bus < MAX_BUSES and 0 <= dst_bus < MAX_BUSES and src_bus != dst_bus):
            return False
        if src_bus == int(BusId.BABYLONIAN_ISOLATED) and dst_bus == int(BusId.ENVIRONMENT_REVERB):
            return False
        self.buses[src_bus].sends.append(BusSend(dst_bus, db_to_linear(gain_db), pre_fader))
        return self.rebuild_topology()

    def rebuild_topology(self) -> bool:
        in_deg = [0] * MAX_BUSES
        active_total = 0
        for b in self.buses:
            if not b.active:
                continue
            active_total += 1
            if b.parent_bus is not None and self.buses[b.parent_bus].active:
                in_deg[b.parent_bus] += 1
            for s in b.sends:
                if self.buses[s.target_bus].active:
                    in_deg[s.target_bus] += 1
        q: deque[int] = deque(i for i in range(MAX_BUSES) if self.buses[i].active and in_deg[i] == 0)
        self.topo_order.clear()
        while q:
            u = q.popleft()
            self.topo_order.append(u)
            b = self.buses[u]
            if b.parent_bus is not None and self.buses[b.parent_bus].active:
                in_deg[b.parent_bus] -= 1
                if in_deg[b.parent_bus] == 0:
                    q.append(b.parent_bus)
            for s in b.sends:
                if self.buses[s.target_bus].active:
                    in_deg[s.target_bus] -= 1
                    if in_deg[s.target_bus] == 0:
                        q.append(s.target_bus)
        return len(self.topo_order) == active_total

    def clear_accumulators(self) -> None:
        for b in self.buses:
            b.accum_l = 0.0
            b.accum_r = 0.0

    def inject_bus(self, bus_id: int, l: float, r: float) -> None:
        if 0 <= bus_id < MAX_BUSES and self.buses[bus_id].active:
            self.buses[bus_id].accum_l += sanitize(l)
            self.buses[bus_id].accum_r += sanitize(r)

    def process_frame(self) -> Tuple[float, float]:
        any_solo = any(b.active and b.solo for b in self.buses[1:])
        sqrt2 = math.sqrt(2.0)
        for bid in self.topo_order:
            b = self.buses[bid]
            in_l, in_r = sanitize(b.accum_l), sanitize(b.accum_r)
            for s in b.sends:
                if s.pre_fader:
                    self.buses[s.target_bus].accum_l += in_l * s.gain
                    self.buses[s.target_bus].accum_r += in_r * s.gain
            gain = b.fader_gain.step()
            pl, pr = equal_power_pan(b.pan.step())
            audible = (not b.muted) and (bid == 0 or not any_solo or b.solo)
            out_l = in_l * gain * pl * sqrt2 if audible else 0.0
            out_r = in_r * gain * pr * sqrt2 if audible else 0.0
            if b.soft_clip_enabled:
                out_l = soft_clip_tanh(out_l, b.soft_clip_drive)
                out_r = soft_clip_tanh(out_r, b.soft_clip_drive)
            b.out_l, b.out_r = sanitize(out_l), sanitize(out_r)
            b.meter.update(b.out_l, b.out_r)
            for s in b.sends:
                if not s.pre_fader:
                    self.buses[s.target_bus].accum_l += b.out_l * s.gain
                    self.buses[s.target_bus].accum_r += b.out_r * s.gain
            if b.parent_bus is not None:
                self.buses[b.parent_bus].accum_l += b.out_l
                self.buses[b.parent_bus].accum_r += b.out_r
        return self.buses[0].out_l, self.buses[0].out_r

    def allocate_voice(self, voice_id: int, bus_id: int, priority: int,
                       rms_level: float, is_protected_crafted: bool) -> Optional[int]:
        if not (0 <= bus_id < MAX_BUSES):
            return None
        free_slot = None
        for i in range(self.max_voices):
            v = self.voices[i]
            if v.active and v.voice_id == voice_id:
                v.bus_id, v.priority, v.rms_level, v.age_sec = bus_id, priority, sanitize(rms_level), 0.0
                return i
            if not v.active and free_slot is None:
                free_slot = i
        if free_slot is not None:
            self.voices[free_slot] = VoiceSlot(voice_id, True, bus_id, priority, 0.0, sanitize(rms_level), is_protected_crafted)
            return free_slot
        victim, best_score = None, float("inf")
        for i in range(self.max_voices):
            v = self.voices[i]
            if v.is_protected_crafted and not is_protected_crafted:
                continue
            if v.priority > priority:
                continue
            score = v.priority * 100.0 + v.rms_level * 20.0 - v.age_sec * 2.0
            if score < best_score:
                best_score, victim = score, i
        if victim is not None:
            self.voices[victim] = VoiceSlot(voice_id, True, bus_id, priority, 0.0, sanitize(rms_level), is_protected_crafted)
        return victim
