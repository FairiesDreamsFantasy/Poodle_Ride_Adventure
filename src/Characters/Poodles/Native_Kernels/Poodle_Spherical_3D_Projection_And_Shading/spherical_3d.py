# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math


class PartKind(IntEnum):
    TORSO = 0
    CRANIUM = 1
    POMPOM = 2
    PAW = 3
    TAIL_45 = 4
    DRY_NOSE = 5
    CHARM = 6


@dataclass(frozen=True)
class Vec3:
    x: float
    y: float
    z: float

    def dot(self, other: "Vec3") -> float:
        return self.x * other.x + self.y * other.y + self.z * other.z

    def normalized(self) -> "Vec3":
        l2 = self.dot(self)
        if l2 <= 1e-18:
            return Vec3(0.0, 1.0, 0.0)
        inv = 1.0 / math.sqrt(l2)
        return Vec3(self.x * inv, self.y * inv, self.z * inv)


@dataclass(frozen=True)
class SphereNode:
    kind: PartKind
    local_center: Vec3
    radii: Vec3
    base_rgb: tuple[float, float, float]
    roughness: float = 0.45


@dataclass(frozen=True)
class ProjectedSphere:
    kind: PartKind
    screen_x: float
    screen_y: float
    rx: float
    ry: float
    depth: float
    shaded_rgb: tuple[float, float, float]
    specular_lobe: float


def rotate_yaw_pitch(v: Vec3, yaw_rad: float, pitch_rad: float) -> Vec3:
    cy, sy = math.cos(yaw_rad), math.sin(yaw_rad)
    cp, sp = math.cos(pitch_rad), math.sin(pitch_rad)
    x1 = v.x * cy + v.z * sy
    z1 = -v.x * sy + v.z * cy
    return Vec3(x1, v.y * cp - z1 * sp, v.y * sp + z1 * cp)


def ggx_ndf(ndh: float, roughness: float) -> float:
    n = max(0.0, min(1.0, ndh))
    r = max(0.04, roughness)
    a = r * r
    a2 = a * a
    d = (n * n) * (a2 - 1.0) + 1.0
    return a2 / (math.pi * d * d + 1e-12)


def project_and_sort(
    nodes: list[SphereNode],
    cam_pos: Vec3,
    yaw_rad: float,
    pitch_rad: float,
    focal_px: float,
    viewport_w: float,
    viewport_h: float,
    poodle_y_offset: float,
    rider_lean_y_offset: float,
    sun_dir: Vec3,
) -> list[ProjectedSphere]:
    _ = rider_lean_y_offset
    sun = sun_dir.normalized()
    out: list[ProjectedSphere] = []
    for n in nodes:
        wp = Vec3(n.local_center.x, n.local_center.y + poodle_y_offset, n.local_center.z)
        delta = Vec3(wp.x - cam_pos.x, wp.y - cam_pos.y, wp.z - cam_pos.z)
        vp = rotate_yaw_pitch(delta, -yaw_rad, -pitch_rad)
        if vp.z <= 0.25:
            continue
        inv_z = max(1.0, focal_px) / vp.z
        view_dir = Vec3(-delta.x, -delta.y, -delta.z).normalized()
        normal = Vec3(0.25 * view_dir.x + 0.5 * sun.x, 0.85, 0.25 * view_dir.z + 0.5 * sun.z).normalized()
        half_v = Vec3(view_dir.x + sun.x, view_dir.y + sun.y, view_dir.z + sun.z).normalized()
        wrap = 0.55 if n.kind == PartKind.POMPOM else 0.35
        diffuse = max(0.0, min(1.0, (normal.dot(sun) + wrap) / (1.0 + wrap)))
        f0 = 0.65 if n.kind == PartKind.CHARM else 0.045
        fres = f0 + (1.0 - f0) * ((1.0 - max(0.0, min(1.0, normal.dot(view_dir)))) ** 5)
        spec = ggx_ndf(normal.dot(half_v), n.roughness) * fres
        if n.kind == PartKind.DRY_NOSE:
            spec *= 1.35
        spec /= 1.0 + 0.25 * spec
        light = 0.24 + 0.76 * diffuse
        rgb = (
            max(0.0, min(1.0, n.base_rgb[0] * light + spec * 0.45)),
            max(0.0, min(1.0, n.base_rgb[1] * light + spec * 0.45)),
            max(0.0, min(1.0, n.base_rgb[2] * light + spec * 0.45)),
        )
        out.append(
            ProjectedSphere(
                kind=n.kind,
                screen_x=viewport_w * 0.5 + vp.x * inv_z,
                screen_y=viewport_h * 0.5 - vp.y * inv_z,
                rx=abs(n.radii.x * inv_z),
                ry=abs(n.radii.y * inv_z),
                depth=vp.z,
                shaded_rgb=rgb,
                specular_lobe=spec,
            )
        )
    out.sort(key=lambda item: item.depth, reverse=True)
    return out
