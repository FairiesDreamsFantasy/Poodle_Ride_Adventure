# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import IntEnum
import math
from typing import List, Tuple


SPEED_OF_SOUND_M_S = 343.2
FT_TO_METERS = 0.3048
MAX_BIBO_FEEDBACK = 0.96


class AcousticEnclosure(IntEnum):
    INDOOR_ROOM = 0
    OPEN_PORCH = 1
    ARCHWAY = 2
    MEDITATION_HALL = 3
    OUTDOOR_COURTYARD = 4


@dataclass(frozen=True)
class RoomCavity:
    width_ft: float
    length_ft: float
    ceiling_ft: float
    floor_alpha: float
    ceiling_alpha: float
    wall_alpha: float
    temperature_c: float = 21.0
    relative_humidity_pct: float = 48.0
    listener_distance_m: float = 2.5
    enclosure: AcousticEnclosure = AcousticEnclosure.INDOOR_ROOM


@dataclass(frozen=True)
class EarlyReflectionTap:
    delay_sec: float
    gain: float
    pan: float


@dataclass(frozen=True)
class DerivedReverbProfile:
    volume_m3: float
    surface_area_m2: float
    mean_absorption: float
    air_attenuation_m: float
    rt60_sec: float
    room_constant_m2: float
    critical_distance_m: float
    wet_gain: float
    dry_gain: float
    pre_delay_sec: float
    schroeder_feedback: float
    hf_damping_hz: float
    bypass_dry_zone: bool
    early_taps: Tuple[EarlyReflectionTap, ...]


def _clamp(v: float, lo: float, hi: float) -> float:
    if not math.isfinite(v):
        return lo
    return max(lo, min(hi, v))


def iso9613_air_absorption_m(freq_hz: float, temp_c: float, rh_pct: float) -> float:
    f = _clamp(freq_hz, 63.0, 16000.0)
    t_k = _clamp(temp_c + 273.15, 240.0, 330.0)
    t_rel = t_k / 293.15
    rh = _clamp(rh_pct, 5.0, 100.0)

    c_sat = -6.8346 * ((273.16 / t_k) ** 1.261) + 4.6151
    h_mol = rh * (10.0 ** c_sat)

    fr_o = 24.0 + 4.04e4 * h_mol * ((0.02 + h_mol) / (0.391 + h_mol))
    fr_n = (t_rel ** -0.5) * (9.0 + 280.0 * h_mol * math.exp(-4.170 * ((t_rel ** (-1.0 / 3.0)) - 1.0)))

    f2 = f * f
    classic = 1.84e-11 * math.sqrt(t_rel)
    o2 = 0.01275 * math.exp(-2239.1 / t_k) / (fr_o + f2 / fr_o)
    n2 = 0.1068 * math.exp(-3352.0 / t_k) / (fr_n + f2 / fr_n)
    alpha_db_m = 8.686 * f2 * (classic + (t_rel ** -2.5) * (o2 + n2))
    return _clamp(alpha_db_m / 4.342944819, 0.0001, 0.08)


def derive_eyring_reverb(cavity: RoomCavity, sample_rate_hz: float = 48000.0) -> DerivedReverbProfile:
    fs = _clamp(sample_rate_hz, 22050.0, 192000.0)
    w_m = _clamp(cavity.width_ft, 4.0, 5000.0) * FT_TO_METERS
    l_m = _clamp(cavity.length_ft, 4.0, 5000.0) * FT_TO_METERS
    h_m = _clamp(cavity.ceiling_ft, 7.0, 200.0) * FT_TO_METERS

    vol = w_m * l_m * h_m
    s_floor = w_m * l_m
    s_walls = 2.0 * (w_m + l_m) * h_m
    s_total = 2.0 * s_floor + s_walls

    a_floor = _clamp(cavity.floor_alpha, 0.01, 0.99)
    a_ceil = _clamp(cavity.ceiling_alpha, 0.01, 0.99)
    a_wall = _clamp(cavity.wall_alpha, 0.01, 0.99)

    if cavity.enclosure == AcousticEnclosure.OUTDOOR_COURTYARD:
        a_ceil = 0.99
        a_wall = _clamp(a_wall + 0.55, 0.65, 0.98)

    alpha_bar = _clamp((s_floor * a_floor + s_floor * a_ceil + s_walls * a_wall) / s_total, 0.015, 0.985)
    m_air = iso9613_air_absorption_m(2000.0, cavity.temperature_c, cavity.relative_humidity_pct)

    if cavity.enclosure in (
        AcousticEnclosure.OPEN_PORCH,
        AcousticEnclosure.ARCHWAY,
        AcousticEnclosure.MEDITATION_HALL,
    ):
        return DerivedReverbProfile(
            volume_m3=vol,
            surface_area_m2=s_total,
            mean_absorption=alpha_bar,
            air_attenuation_m=m_air,
            rt60_sec=0.0,
            room_constant_m2=0.0,
            critical_distance_m=0.0,
            wet_gain=0.0,
            dry_gain=1.0,
            pre_delay_sec=0.0,
            schroeder_feedback=0.0,
            hf_damping_hz=_clamp(0.42 * fs, 1000.0, 18000.0),
            bypass_dry_zone=True,
            early_taps=(),
        )

    denom = -s_total * math.log(1.0 - alpha_bar) + 4.0 * m_air * vol
    rt60 = _clamp((0.161 * vol) / denom if denom > 1e-6 else 0.35, 0.08, 6.5)
    room_const = (s_total * alpha_bar) / (1.0 - alpha_bar)
    crit_dist = 0.141 * math.sqrt(1.6 * room_const)
    r_list = _clamp(cavity.listener_distance_m, 0.6, 40.0)
    rev_ratio = (r_list * r_list) / (crit_dist * crit_dist + r_list * r_list)
    wet = _clamp(0.10 + 0.48 * rev_ratio, 0.04, 0.58)

    if cavity.enclosure == AcousticEnclosure.OUTDOOR_COURTYARD:
        wet *= 0.28
        rt60 = _clamp(rt60 * 0.45, 0.08, 0.85)

    w_r = math.sqrt(1.0 - a_wall)
    f_r = math.sqrt(1.0 - a_floor)
    c_r = math.sqrt(1.0 - a_ceil)
    dists = (0.50 * w_m, 0.62 * w_m, 0.50 * l_m, 0.68 * l_m, 0.85 * h_m, 1.15 * h_m)
    refls = (w_r, w_r, w_r, w_r, f_r, c_r)
    pans = (-0.75, 0.75, -0.35, 0.35, 0.0, 0.12)
    taps = tuple(
        EarlyReflectionTap(
            delay_sec=_clamp(d, 1.2, 65.0) / SPEED_OF_SOUND_M_S,
            gain=_clamp((r * math.exp(-0.5 * m_air * _clamp(d, 1.2, 65.0))) / (1.0 + 0.25 * _clamp(d, 1.2, 65.0)), 0.01, 0.65),
            pan=p,
        )
        for d, r, p in zip(dists, refls, pans)
    )

    return DerivedReverbProfile(
        volume_m3=vol,
        surface_area_m2=s_total,
        mean_absorption=alpha_bar,
        air_attenuation_m=m_air,
        rt60_sec=rt60,
        room_constant_m2=room_const,
        critical_distance_m=crit_dist,
        wet_gain=wet,
        dry_gain=math.sqrt(1.0 - 0.5 * wet * wet),
        pre_delay_sec=_clamp(((2.0 * vol) / s_total) / SPEED_OF_SOUND_M_S, 0.004, 0.065),
        schroeder_feedback=_clamp(10.0 ** ((-3.0 * 0.037) / rt60), 0.12, MAX_BIBO_FEEDBACK),
        hf_damping_hz=_clamp(11500.0 * math.exp(-18.0 * m_air) * (1.0 - 0.35 * alpha_bar), 1400.0, 0.44 * fs),
        bypass_dry_zone=False,
        early_taps=taps,
    )


@dataclass
class _Comb:
    buf: List[float]
    idx: int = 0
    feedback: float = 0.0
    damp: float = 0.25
    lp: float = 0.0

    def tick(self, x: float) -> float:
        d = self.buf[self.idx]
        self.lp = d * (1.0 - self.damp) + self.lp * self.damp
        self.buf[self.idx] = max(-2.0, min(2.0, x + self.lp * self.feedback))
        self.idx = (self.idx + 1) % len(self.buf)
        return d


@dataclass
class SchroederReverbModel:
    sample_rate_hz: float = 48000.0
    wet_gain: float = 0.0
    dry_gain: float = 1.0
    bypassed: bool = True
    combs: List[_Comb] = field(default_factory=list)

    def __post_init__(self) -> None:
        fs = _clamp(self.sample_rate_hz, 22050.0, 192000.0)
        self.combs = [_Comb([0.0] * max(16, int(round(ms * 0.001 * fs)))) for ms in (29.7, 37.1, 41.1, 43.7)]

    def configure(self, profile: DerivedReverbProfile) -> None:
        self.bypassed = profile.bypass_dry_zone
        self.wet_gain = _clamp(profile.wet_gain, 0.0, 0.85)
        self.dry_gain = _clamp(profile.dry_gain, 0.0, 1.0)
        damp = _clamp(math.exp((-2.0 * math.pi * profile.hf_damping_hz) / self.sample_rate_hz), 0.02, 0.94)
        rt60 = _clamp(profile.rt60_sec, 0.08, 6.5)
        for c in self.combs:
            tau = len(c.buf) / self.sample_rate_hz
            c.feedback = 0.0 if self.bypassed else _clamp(10.0 ** ((-3.0 * tau) / rt60), 0.0, MAX_BIBO_FEEDBACK)
            c.damp = damp

    def process_mono(self, samples: List[float]) -> List[float]:
        if self.bypassed or self.wet_gain <= 1e-6:
            return [max(-2.0, min(2.0, s)) if math.isfinite(s) else 0.0 for s in samples]
        out: List[float] = []
        for s in samples:
            x = max(-2.0, min(2.0, s)) if math.isfinite(s) else 0.0
            wet = sum(c.tick(0.25 * x) for c in self.combs)
            out.append(max(-2.0, min(2.0, x * self.dry_gain + wet * self.wet_gain)))
        return out
