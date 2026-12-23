# SPDX-License-Identifier: GPL-3.0-or-later
"""
Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Model (Python 3)
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Tuple

SPEED_OF_SOUND_MPS: float = 343.2
HEAD_RADIUS_M: float = 0.0875
MIN_REF_DISTANCE_M: float = 1.0
MAX_DISTANCE_M: float = 10000.0


class DistanceModel(IntEnum):
    INVERSE = 0
    LINEAR = 1
    EXPONENTIAL = 2


class EchoCharacter(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3


class EchoArea(IntEnum):
    FOYER_GRAND = 0
    CHAMBER_INDOOR = 1
    PORCH_SEMI_OPEN = 2
    GARDEN_OPEN = 3
    DRY_BYPASS = 4


@dataclass(frozen=True)
class Vec3:
    x: float
    y: float
    z: float

    def sub(self, other: "Vec3") -> "Vec3":
        return Vec3(self.x - other.x, self.y - other.y, self.z - other.z)

    def dot(self, other: "Vec3") -> float:
        return self.x * other.x + self.y * other.y + self.z * other.z

    def cross(self, other: "Vec3") -> "Vec3":
        return Vec3(
            self.y * other.z - self.z * other.y,
            self.z * other.x - self.x * other.z,
            self.x * other.y - self.y * other.x,
        )

    def normalize(self, fallback: "Vec3") -> "Vec3":
        lsq = self.dot(self)
        if not math.isfinite(lsq) or lsq < 1.0e-12:
            return fallback
        inv = 1.0 / math.sqrt(lsq)
        return Vec3(self.x * inv, self.y * inv, self.z * inv)


@dataclass(frozen=True)
class EchoProfile:
    enabled: bool
    primary_delay_ms: float
    secondary_delay_ms: float
    primary_gain: float
    secondary_gain: float
    feedback: float
    high_damping_cutoff_hz: float


@dataclass(frozen=True)
class SpatialSolution:
    distance_m: float
    azimuth_rad: float
    elevation_rad: float
    distance_gain: float
    itd_seconds: float
    stereo_left_gain: float
    stereo_right_gain: float
    doppler_ratio: float


def _clamp(val: float, lo: float, hi: float) -> float:
    return lo if not math.isfinite(val) else max(lo, min(hi, val))


def distance_attenuation(
    distance_m: float,
    ref_dist: float = 1.0,
    max_dist: float = 10000.0,
    rolloff: float = 1.0,
    model: DistanceModel = DistanceModel.INVERSE,
) -> float:
    r = _clamp(ref_dist, MIN_REF_DISTANCE_M, MAX_DISTANCE_M)
    m = _clamp(max_dist, r + 1.0, MAX_DISTANCE_M * 10.0)
    k = _clamp(rolloff, 0.0, 10.0)
    d = _clamp(abs(distance_m) if math.isfinite(distance_m) else r, r, m)
    if model == DistanceModel.LINEAR:
        return _clamp(1.0 - k * ((d - r) / max(m - r, 1.0e-6)), 0.0, 1.0)
    if model == DistanceModel.EXPONENTIAL:
        return _clamp((d / r) ** (-k), 0.0, 1.0)
    return _clamp(r / max(r + k * (d - r), 1.0e-6), 0.0, 1.0)


def woodworth_itd(azimuth_rad: float) -> float:
    az = _clamp(azimuth_rad, -math.pi, math.pi)
    abs_az = abs(az)
    theta = abs_az if abs_az <= 0.5 * math.pi else math.pi - abs_az
    itd = (HEAD_RADIUS_M / SPEED_OF_SOUND_MPS) * (theta + math.sin(theta))
    return itd if az >= 0.0 else -itd


def resolve_echo_profile(character: EchoCharacter, area: EchoArea) -> EchoProfile:
    p_ms, s_ms = (120.0, 250.0) if character == EchoCharacter.ANNINNE_AMELIA else (150.0, 300.0)
    table = {
        EchoArea.FOYER_GRAND: (True, 0.34, 0.21, 0.26, 4600.0),
        EchoArea.CHAMBER_INDOOR: (True, 0.24, 0.13, 0.18, 3800.0),
        EchoArea.PORCH_SEMI_OPEN: (True, 0.14, 0.07, 0.09, 3100.0),
        EchoArea.GARDEN_OPEN: (True, 0.08, 0.03, 0.04, 2500.0),
        EchoArea.DRY_BYPASS: (False, 0.0, 0.0, 0.0, 8000.0),
    }
    enabled, g1, g2, fb, cut = table[area]
    return EchoProfile(enabled, p_ms, s_ms, g1, g2, fb, cut)


def solve_spatial(
    listener_pos: Vec3,
    listener_fwd: Vec3,
    listener_up: Vec3,
    listener_vel: Vec3,
    source_pos: Vec3,
    source_vel: Vec3,
    ref_dist: float = 1.0,
    max_dist: float = 10000.0,
    rolloff: float = 1.0,
    model: DistanceModel = DistanceModel.INVERSE,
) -> SpatialSolution:
    fwd = listener_fwd.normalize(Vec3(0.0, 0.0, -1.0))
    up = listener_up.normalize(Vec3(0.0, 1.0, 0.0))
    right = fwd.cross(up).normalize(Vec3(1.0, 0.0, 0.0))
    rel = source_pos.sub(listener_pos)
    dist = math.sqrt(rel.dot(rel))
    lx, ly, lz = rel.dot(right), rel.dot(up), rel.dot(fwd)
    az = math.atan2(lx, lz) if dist > 1.0e-6 else 0.0
    el = math.atan2(ly, math.hypot(lx, lz)) if dist > 1.0e-6 else 0.0
    dg = distance_attenuation(dist, ref_dist, max_dist, rolloff, model)
    s = math.sin(az)
    ild_l = _clamp(0.74 - 0.26 * s, 0.35, 1.0)
    ild_r = _clamp(0.74 + 0.26 * s, 0.35, 1.0)
    pan_angle = (_clamp(s, -1.0, 1.0) + 1.0) * 0.25 * math.pi
    doppler = 1.0
    if dist > 1.0e-4:
        direction = Vec3(rel.x / dist, rel.y / dist, rel.z / dist)
        vs = _clamp(source_vel.dot(direction), -80.0, 80.0)
        vd = _clamp(listener_vel.dot(direction), -80.0, 80.0)
        doppler = _clamp((SPEED_OF_SOUND_MPS + vd) / max(SPEED_OF_SOUND_MPS + vs, 40.0), 0.5, 2.0)
    return SpatialSolution(
        dist, az, el, dg, woodworth_itd(az),
        math.cos(pan_angle) * dg * ild_l,
        math.sin(pan_angle) * dg * ild_r,
        doppler,
    )
