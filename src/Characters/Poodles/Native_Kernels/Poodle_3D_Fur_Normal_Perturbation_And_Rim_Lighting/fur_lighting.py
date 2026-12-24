# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
import math


@dataclass(frozen=True)
class Vec3:
    x: float
    y: float
    z: float


@dataclass(frozen=True)
class FurShaderSpec:
    curl_freq: float
    bump_strength: float
    primary_roughness: float
    secondary_roughness: float
    primary_shift: float
    secondary_shift: float
    rim_power: float
    rim_gain: float
    diffuse_wrap: float


@dataclass(frozen=True)
class FurSample:
    diffuse: float
    primary_spec: float
    secondary_spec: float
    rim_term: float
    total_intensity: float
    perturbed_normal: Vec3


def _norm(v: Vec3) -> Vec3:
    m = math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
    if m < 1e-12:
        return Vec3(0.0, 1.0, 0.0)
    return Vec3(v.x / m, v.y / m, v.z / m)


def _dot(a: Vec3, b: Vec3) -> float:
    return a.x * b.x + a.y * b.y + a.z * b.z


def _hash_lattice(x: int, y: int, z: int) -> float:
    h = ((x & 0xFFFFFFFF) * 374761393 + (y & 0xFFFFFFFF) * 668265263 + (z & 0xFFFFFFFF) * 2147483647) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h = (h ^ (h >> 16)) & 0x00FFFFFF
    return h / 16777216.0


def _fade(t: float) -> float:
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0)


def _value_noise3(x: float, y: float, z: float) -> float:
    fx, fy, fz = math.floor(x), math.floor(y), math.floor(z)
    ix, iy, iz = int(fx), int(fy), int(fz)
    ux, uy, uz = _fade(x - fx), _fade(y - fy), _fade(z - fz)
    x00 = _hash_lattice(ix, iy, iz) + ux * (_hash_lattice(ix + 1, iy, iz) - _hash_lattice(ix, iy, iz))
    x10 = _hash_lattice(ix, iy + 1, iz) + ux * (_hash_lattice(ix + 1, iy + 1, iz) - _hash_lattice(ix, iy + 1, iz))
    x01 = _hash_lattice(ix, iy, iz + 1) + ux * (_hash_lattice(ix + 1, iy, iz + 1) - _hash_lattice(ix, iy, iz + 1))
    x11 = _hash_lattice(ix, iy + 1, iz + 1) + ux * (_hash_lattice(ix + 1, iy + 1, iz + 1) - _hash_lattice(ix, iy + 1, iz + 1))
    y0 = x00 + uy * (x10 - x00)
    y1 = x01 + uy * (x11 - x01)
    return y0 + uz * (y1 - y0)


def spec_for_poodle(crafted_index: int) -> FurShaderSpec:
    if crafted_index == 1:
        return FurShaderSpec(6.5, 0.22, 0.30, 0.52, -0.06, 0.09, 3.2, 0.34, 0.26)
    if crafted_index == 2:
        return FurShaderSpec(8.0, 0.18, 0.38, 0.62, -0.08, 0.10, 2.8, 0.30, 0.28)
    if crafted_index == 3:
        return FurShaderSpec(7.4, 0.16, 0.36, 0.58, -0.07, 0.11, 3.0, 0.32, 0.25)
    return FurShaderSpec(9.2, 0.26, 0.42, 0.68, -0.08, 0.12, 3.4, 0.38, 0.24)


def fbm3(x: float, y: float, z: float, octaves: int = 3) -> float:
    s, amp, freq = 0.0, 0.5, 1.0
    for _ in range(max(1, min(6, octaves))):
        s += amp * (2.0 * _value_noise3(x * freq, y * freq, z * freq) - 1.0)
        freq *= 2.03
        amp *= 0.5
    return s


def kajiya_kay_lobe(shifted_tangent: Vec3, half_vec: Vec3, roughness: float) -> float:
    tdoth = max(-1.0, min(1.0, _dot(_norm(shifted_tangent), _norm(half_vec))))
    sin_th = math.sqrt(max(0.0, 1.0 - tdoth * tdoth))
    r = max(0.05, min(1.0, roughness))
    return sin_th ** max(1.0, 2.0 / (r * r) - 2.0)


def evaluate_fur(spec: FurShaderSpec, pos: Vec3, normal: Vec3, tangent: Vec3, view_dir: Vec3, light_dir: Vec3) -> FurSample:
    eps = 0.015
    f0 = fbm3(pos.x * spec.curl_freq, pos.y * spec.curl_freq, pos.z * spec.curl_freq, 3)
    gx = (fbm3((pos.x + eps) * spec.curl_freq, pos.y * spec.curl_freq, pos.z * spec.curl_freq, 3) - f0) / eps
    gy = (fbm3(pos.x * spec.curl_freq, (pos.y + eps) * spec.curl_freq, pos.z * spec.curl_freq, 3) - f0) / eps
    gz = (fbm3(pos.x * spec.curl_freq, pos.y * spec.curl_freq, (pos.z + eps) * spec.curl_freq, 3) - f0) / eps
    bn = _norm(normal)
    n = _norm(Vec3(bn.x - spec.bump_strength * gx, bn.y - spec.bump_strength * gy, bn.z - spec.bump_strength * gz))
    l, v = _norm(light_dir), _norm(view_dir)
    h = _norm(Vec3(l.x + v.x, l.y + v.y, l.z + v.z))
    wrap = max(0.0, min(0.8, spec.diffuse_wrap))
    diffuse = max(0.0, (_dot(n, l) + wrap) / (1.0 + wrap))
    t1 = Vec3(tangent.x + spec.primary_shift * n.x, tangent.y + spec.primary_shift * n.y, tangent.z + spec.primary_shift * n.z)
    t2 = Vec3(tangent.x + spec.secondary_shift * n.x, tangent.y + spec.secondary_shift * n.y, tangent.z + spec.secondary_shift * n.z)
    s1 = 0.28 * kajiya_kay_lobe(t1, h, spec.primary_roughness) * max(0.15, diffuse)
    s2 = 0.14 * kajiya_kay_lobe(t2, h, spec.secondary_roughness) * max(0.15, diffuse)
    ndotv = max(0.0, min(1.0, _dot(n, v)))
    rim = spec.rim_gain * ((1.0 - ndotv) ** spec.rim_power)
    return FurSample(diffuse, s1, s2, rim, diffuse + s1 + s2 + rim, n)
