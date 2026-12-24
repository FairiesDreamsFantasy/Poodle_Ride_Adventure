# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Sequence, Tuple

ANNINNE_TAP1_MS = 120.0
ANNINNE_TAP2_MS = 250.0
CORE_TAP1_MS = 150.0
CORE_TAP2_MS = 300.0
SPEED_OF_SOUND_MPS = 343.2
OCTAVE_FREQS_HZ: Tuple[float, ...] = (125.0, 250.0, 500.0, 1000.0, 2000.0, 4000.0, 8000.0, 16000.0)


class EchoPoodleId(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3
    CLASSIC = 4
    BABYLONIAN = 5


class EchoAreaId(IntEnum):
    FOYER = 0
    GARDEN = 1
    PORCH = 2
    TEA_ROOM = 3
    DISHWASHER_ROOM = 4
    LOBBY_ELEVATOR = 5
    RUGGED_FIELD = 6
    STORYBOOK_HALL = 7


@dataclass(frozen=True)
class RoomAcousticSpec:
    area: EchoAreaId
    volume_m3: float
    surface_area_m2: float
    openness_factor: float
    echo_enabled: bool
    band_alpha: Tuple[float, ...]


ROOM_SPECS: Tuple[RoomAcousticSpec, ...] = (
    RoomAcousticSpec(EchoAreaId.FOYER, 1480.0, 790.0, 0.08, True, (0.03, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11, 0.15)),
    RoomAcousticSpec(EchoAreaId.GARDEN, 18000.0, 4200.0, 0.96, False, (0.62, 0.68, 0.74, 0.80, 0.86, 0.90, 0.93, 0.95)),
    RoomAcousticSpec(EchoAreaId.PORCH, 920.0, 510.0, 0.54, True, (0.26, 0.30, 0.34, 0.38, 0.42, 0.46, 0.51, 0.56)),
    RoomAcousticSpec(EchoAreaId.TEA_ROOM, 410.0, 340.0, 0.05, True, (0.14, 0.16, 0.19, 0.22, 0.25, 0.28, 0.32, 0.37)),
    RoomAcousticSpec(EchoAreaId.DISHWASHER_ROOM, 240.0, 232.0, 0.03, True, (0.04, 0.04, 0.05, 0.06, 0.07, 0.09, 0.12, 0.16)),
    RoomAcousticSpec(EchoAreaId.LOBBY_ELEVATOR, 38.0, 68.0, 0.02, True, (0.02, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.11)),
    RoomAcousticSpec(EchoAreaId.RUGGED_FIELD, 24000.0, 5600.0, 0.98, False, (0.72, 0.78, 0.84, 0.88, 0.91, 0.94, 0.96, 0.98)),
    RoomAcousticSpec(EchoAreaId.STORYBOOK_HALL, 840.0, 560.0, 0.06, True, (0.16, 0.18, 0.21, 0.24, 0.27, 0.31, 0.35, 0.40)),
)


@dataclass(frozen=True)
class EchoTapProfile:
    poodle: EchoPoodleId
    area: EchoAreaId
    active: bool
    tap1_ms: float
    tap2_ms: float
    tap1_gain: float
    tap2_gain: float
    feedback_gain: float
    lowpass_cutoff_hz: float
    rt60_1khz_s: float
    direct_wet_mix: float


def get_room_spec(area: EchoAreaId) -> RoomAcousticSpec:
    return ROOM_SPECS[int(area)]


def air_attenuation_db_per_m(freq_hz: float, temp_c: float = 21.0, rel_humidity: float = 48.0) -> float:
    f = max(60.0, freq_hz)
    tk = max(220.0, temp_c + 273.15)
    rh = max(5.0, min(100.0, rel_humidity))
    t_rel = tk / 293.15
    psat = 10.0 ** (-6.8346 * ((273.16 / tk) ** 1.261) + 4.6151)
    h = rh * psat
    fr_o = 24.0 + 40400.0 * h * ((0.02 + h) / (0.391 + h))
    fr_n = (t_rel ** -0.5) * (9.0 + 280.0 * h * math.exp(-4.17 * ((t_rel ** (-1.0 / 3.0)) - 1.0)))
    f2 = f * f
    term_o = 0.01275 * math.exp(-2239.1 / tk) / (fr_o + f2 / fr_o)
    term_n = 0.1068 * math.exp(-3352.0 / tk) / (fr_n + f2 / fr_n)
    alpha_np = f2 * (1.84e-11 * math.sqrt(t_rel) + (t_rel ** -2.5) * (term_o + term_n))
    return 8.685889638 * alpha_np


def compute_eyring_rt60(room: RoomAcousticSpec, band_index: int = 3) -> float:
    if not room.echo_enabled or band_index < 0 or band_index >= len(OCTAVE_FREQS_HZ):
        return 0.0
    alpha = max(0.005, min(0.995, room.band_alpha[band_index]))
    air_np_m = air_attenuation_db_per_m(OCTAVE_FREQS_HZ[band_index], 21.0, 48.0) / 4.342944819
    denom = room.surface_area_m2 * (-math.log(1.0 - alpha)) + 4.0 * air_np_m * room.volume_m3
    if denom <= 1e-9:
        return 0.0
    return (0.161 * room.volume_m3 / denom) * (1.0 - 0.65 * max(0.0, min(1.0, room.openness_factor)))


def build_profile(
    poodle: EchoPoodleId,
    area: EchoAreaId,
    listener_distance_m: float = 4.0,
    temp_c: float = 21.0,
) -> EchoTapProfile:
    if poodle == EchoPoodleId.BABYLONIAN:
        return EchoTapProfile(poodle, area, False, 0.0, 0.0, 0.0, 0.0, 0.0, 1600.0, 0.0, 0.0)
    room = get_room_spec(area)
    sound_mps = SPEED_OF_SOUND_MPS * math.sqrt(max(220.0, temp_c + 273.15) / 293.15)
    t_scale = SPEED_OF_SOUND_MPS / sound_mps
    tap1_ms = (ANNINNE_TAP1_MS if poodle == EchoPoodleId.ANNINNE_AMELIA else CORE_TAP1_MS) * t_scale
    tap2_ms = (ANNINNE_TAP2_MS if poodle == EchoPoodleId.ANNINNE_AMELIA else CORE_TAP2_MS) * t_scale
    rt60 = compute_eyring_rt60(room, 3)
    if not room.echo_enabled:
        return EchoTapProfile(poodle, area, False, tap1_ms, tap2_ms, 0.0, 0.0, 0.0, 8000.0, 0.0, 0.0)
    dist = max(0.5, min(60.0, listener_distance_m))
    scale = 1.0 - 0.55 * room.openness_factor
    g1 = min(0.48, 0.34 * (1.0 - room.band_alpha[3]) * scale / (1.0 + 0.04 * dist))
    g2 = min(0.32, 0.62 * g1)
    rt_norm = max(0.15, min(2.6, rt60))
    return EchoTapProfile(
        poodle=poodle,
        area=area,
        active=True,
        tap1_ms=tap1_ms,
        tap2_ms=tap2_ms,
        tap1_gain=g1,
        tap2_gain=g2,
        feedback_gain=min(0.68, 0.14 + 0.20 * rt_norm * scale),
        lowpass_cutoff_hz=2800.0 + 3600.0 * (1.0 - room.band_alpha[6]),
        rt60_1khz_s=rt60,
        direct_wet_mix=min(0.42, 0.12 + 0.16 * rt_norm * scale),
    )


class EchoDelayProcessor:
    def __init__(self, sample_rate_hz: float = 48000.0, capacity: int = 65536) -> None:
        self.capacity = max(64, capacity)
        self.sample_rate_hz = max(8000.0, sample_rate_hz)
        self.ring_l: List[float] = [0.0] * self.capacity
        self.ring_r: List[float] = [0.0] * self.capacity
        self.write_pos = 0
        self.lp_l = 0.0
        self.lp_r = 0.0

    def _read_frac(self, ring: List[float], delay_samples: float) -> float:
        clamped = max(1.0, min(float(self.capacity - 2), delay_samples))
        pos = float(self.write_pos) - clamped
        while pos < 0.0:
            pos += float(self.capacity)
        i0 = int(pos) % self.capacity
        i1 = (i0 + 1) % self.capacity
        frac = pos - math.floor(pos)
        return ring[i0] * (1.0 - frac) + ring[i1] * frac

    def process_block(self, profile: EchoTapProfile, mono_in: Sequence[float]) -> List[Tuple[float, float]]:
        d1 = (profile.tap1_ms * 0.001) * self.sample_rate_hz
        d2 = (profile.tap2_ms * 0.001) * self.sample_rate_hz
        lp_a = math.exp(-2.0 * math.pi * max(200.0, profile.lowpass_cutoff_hz) / self.sample_rate_hz)
        dry = 1.0 - 0.35 * profile.direct_wet_mix
        out: List[Tuple[float, float]] = []
        for x in mono_in:
            if not profile.active:
                out.append((x, x))
                continue
            r1 = self._read_frac(self.ring_l, d1)
            r2 = self._read_frac(self.ring_r, d2)
            self.lp_l = (1.0 - lp_a) * r1 + lp_a * self.lp_l
            self.lp_r = (1.0 - lp_a) * r2 + lp_a * self.lp_r
            cl = self.lp_l * profile.tap1_gain + self.lp_r * 0.28 * profile.tap2_gain
            cr = self.lp_r * profile.tap2_gain + self.lp_l * 0.28 * profile.tap1_gain
            self.ring_l[self.write_pos] = x + profile.feedback_gain * self.lp_r
            self.ring_r[self.write_pos] = x + profile.feedback_gain * self.lp_l
            self.write_pos = (self.write_pos + 1) % self.capacity
            out.append((dry * x + profile.direct_wet_mix * cl, dry * x + profile.direct_wet_mix * cr))
        return out
