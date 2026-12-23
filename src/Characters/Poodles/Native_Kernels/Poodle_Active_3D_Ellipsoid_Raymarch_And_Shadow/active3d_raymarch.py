# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
import math

ANNINNE_TAIL_RAD = 0.7853981633974483


@dataclass(frozen=True)
class SdfVec3:
    x: float
    y: float
    z: float


@dataclass(frozen=True)
class AnatomyAssembly:
    torso_rx: float
    torso_ry: float
    torso_rz: float
    head_r: float
    muzzle_len: float
    tail_angle_rad: float
    poodle_y_offset: float
    rider_lean_y_offset: float
    blend_k: float


@dataclass(frozen=True)
class RayHit:
    distance_m: float
    sdf_val: float
    soft_shadow: float
    normal: SdfVec3


def _norm(v: SdfVec3) -> SdfVec3:
    m = math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
    return SdfVec3(0.0, 1.0, 0.0) if m < 1e-12 else SdfVec3(v.x / m, v.y / m, v.z / m)


def smin(a: float, b: float, k: float) -> float:
    kk = max(1e-5, k)
    h = max(kk - abs(a - b), 0.0) / kk
    return min(a, b) - h * h * kk * 0.25


def sd_ellipsoid(p: SdfVec3, r: SdfVec3) -> float:
    rx, ry, rz = max(1e-4, r.x), max(1e-4, r.y), max(1e-4, r.z)
    k0 = math.sqrt((p.x / rx) ** 2 + (p.y / ry) ** 2 + (p.z / rz) ** 2)
    k1 = math.sqrt((p.x / (rx * rx)) ** 2 + (p.y / (ry * ry)) ** 2 + (p.z / (rz * rz)) ** 2)
    if k0 < 1e-12:
        return -min(rx, ry, rz)
    return k0 * (k0 - 1.0) / max(1e-12, k1)


def sd_anatomy(p: SdfVec3, a: AnatomyAssembly) -> float:
    d_torso = sd_ellipsoid(SdfVec3(p.x, p.y - a.poodle_y_offset, p.z), SdfVec3(a.torso_rx, a.torso_ry, a.torso_rz))
    d_head = sd_ellipsoid(
        SdfVec3(p.x - a.torso_rx * 0.85, p.y - (a.poodle_y_offset + a.torso_ry * 1.15), p.z),
        SdfVec3(a.head_r, a.head_r * 1.06, a.head_r * 0.94),
    )
    d_muz = sd_ellipsoid(
        SdfVec3(p.x - (a.torso_rx * 0.85 + a.head_r + a.muzzle_len * 0.45), p.y - (a.poodle_y_offset + a.torso_ry * 1.05), p.z),
        SdfVec3(a.muzzle_len * 0.65, a.head_r * 0.46, a.head_r * 0.42),
    )
    tx = -a.torso_rx * 0.95 - 0.14 * math.cos(a.tail_angle_rad)
    ty = a.poodle_y_offset + a.torso_ry * 0.45 + 0.14 * math.sin(a.tail_angle_rad)
    d_tail = sd_ellipsoid(SdfVec3(p.x - tx, p.y - ty, p.z), SdfVec3(0.11, 0.11, 0.11))
    _ = a.rider_lean_y_offset
    return smin(smin(smin(d_torso, d_head, a.blend_k), d_muz, a.blend_k * 0.6), d_tail, a.blend_k * 0.5)
