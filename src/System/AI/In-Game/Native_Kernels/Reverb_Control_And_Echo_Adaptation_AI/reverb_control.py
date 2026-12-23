# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Reverb Control & Dynamic Echo Adaptation AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

FT_TO_METERS: float = 0.3048
SPEED_OF_SOUND_MS: float = 343.2
EYRING_CONSTANT: float = 0.161


class ZoneClass(IntEnum):
    ENCLOSED_ROOM = 0
    GRAND_FOYER = 1
    PORCH_OPEN = 2
    ARCHWAY_PORTAL = 3
    OUTDOOR_GARDEN = 4
    MEDITATION_HALL = 5
    CAVERN_STONE = 6


class CraftedPoodleEcho(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3


def _clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else (hi if v > hi else v)


@dataclass(frozen=True)
class RoomGeometry:
    length_ft: float
    width_ft: float
    height_ft: float
    floor_alpha: float = 0.18
    wall_alpha: float = 0.14
    ceiling_alpha: float = 0.20
    humidity_pct: float = 50.0
    open_aperture_ratio: float = 0.05
    zone_class: ZoneClass = ZoneClass.ENCLOSED_ROOM


@dataclass(frozen=True)
class ReverbSolution:
    dry_bypass: bool
    volume_m3: float
    surface_area_m2: float
    mean_alpha: float
    rt60_sec: float
    predelay_ms: float
    wet_gain: float
    damping_hz: float
    schroeder_hz: float
    critical_dist_m: float


@dataclass(frozen=True)
class BarkEchoPlan:
    echo_active: bool
    primary_delay_ms: float
    secondary_delay_ms: float
    primary_gain: float
    secondary_gain: float
    feedback_limit: float


def air_attenuation_m(humidity_pct: float) -> float:
    rh = _clamp(humidity_pct, 10.0, 95.0)
    dry_excess = (100.0 - rh) / 90.0
    return 0.0012 + 0.0048 * dry_excess * dry_excess


def is_dry_bypass(geom: RoomGeometry) -> bool:
    return (
        geom.zone_class
        in (
            ZoneClass.PORCH_OPEN,
            ZoneClass.ARCHWAY_PORTAL,
            ZoneClass.OUTDOOR_GARDEN,
            ZoneClass.MEDITATION_HALL,
        )
        or geom.open_aperture_ratio >= 0.42
    )


def solve_cavity(geom: RoomGeometry) -> ReverbSolution:
    lx = _clamp(geom.length_ft, 6.0, 2000.0) * FT_TO_METERS
    ly = _clamp(geom.width_ft, 6.0, 2000.0) * FT_TO_METERS
    lz = _clamp(geom.height_ft, 7.0, 240.0) * FT_TO_METERS

    vol = lx * ly * lz
    area_floor = lx * ly
    area_walls = 2.0 * (lx + ly) * lz
    total_area = 2.0 * area_floor + area_walls

    a_floor = _clamp(geom.floor_alpha, 0.01, 0.98)
    a_wall = _clamp(geom.wall_alpha, 0.01, 0.98)
    a_ceil = _clamp(geom.ceiling_alpha, 0.01, 0.98)
    open_r = _clamp(geom.open_aperture_ratio, 0.0, 0.95)

    closed_alpha = (area_floor * a_floor + area_walls * a_wall + area_floor * a_ceil) / total_area
    eff_alpha = _clamp((1.0 - open_r) * closed_alpha + open_r * 0.99, 0.02, 0.985)

    if is_dry_bypass(geom):
        return ReverbSolution(True, vol, total_area, eff_alpha, 0.0, 0.0, 0.0, 12000.0, 0.0, 1e6)

    m_air = air_attenuation_m(geom.humidity_pct)
    denom = (-total_area * math.log(1.0 - eff_alpha)) + 4.0 * m_air * vol
    rt60 = _clamp((EYRING_CONSTANT * vol) / denom if denom > 1e-6 else 0.25, 0.12, 4.80)
    mean_free_path = (4.0 * vol) / total_area

    return ReverbSolution(
        dry_bypass=False,
        volume_m3=vol,
        surface_area_m2=total_area,
        mean_alpha=eff_alpha,
        rt60_sec=rt60,
        predelay_ms=_clamp((mean_free_path / SPEED_OF_SOUND_MS) * 1000.0, 4.0, 68.0),
        wet_gain=_clamp((1.0 - eff_alpha) * (0.14 + 0.16 * math.log1p(rt60)), 0.04, 0.52),
        damping_hz=_clamp(8800.0 - eff_alpha * 5400.0 - m_air * 320000.0, 1800.0, 9200.0),
        schroeder_hz=2000.0 * math.sqrt(rt60 / vol),
        critical_dist_m=0.057 * math.sqrt(vol / rt60),
    )


def compute_bark_echo(poodle: CraftedPoodleEcho, sol: ReverbSolution) -> BarkEchoPlan:
    d1, d2 = (120.0, 250.0) if poodle == CraftedPoodleEcho.ANNINNE_AMELIA else (150.0, 300.0)
    if sol.dry_bypass or sol.rt60_sec < 0.20:
        return BarkEchoPlan(False, d1, d2, 0.0, 0.0, 0.0)
    scale = _clamp((sol.rt60_sec - 0.15) / 2.20, 0.10, 1.00)
    return BarkEchoPlan(
        echo_active=True,
        primary_delay_ms=d1,
        secondary_delay_ms=d2,
        primary_gain=_clamp(0.32 * scale, 0.04, 0.36),
        secondary_gain=_clamp(0.16 * scale, 0.02, 0.20),
        feedback_limit=_clamp(0.28 * scale, 0.05, 0.34),
    )
