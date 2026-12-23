# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — 3D Spherical Projection & Head Stability Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List


class BodyPartGroup(IntEnum):
    TORSO_OR_LIMB = 0
    HEAD_OR_NOSE = 1
    RIDER_TORSO = 2


@dataclass(frozen=True)
class Vec3:
    x: float
    y: float
    z: float


@dataclass(frozen=True)
class Quat:
    w: float
    x: float
    y: float
    z: float

    @classmethod
    def from_euler_yxz(cls, yaw_rad: float, pitch_rad: float, roll_rad: float) -> "Quat":
        cy, sy = math.cos(yaw_rad * 0.5), math.sin(yaw_rad * 0.5)
        cp, sp = math.cos(pitch_rad * 0.5), math.sin(pitch_rad * 0.5)
        cr, sr = math.cos(roll_rad * 0.5), math.sin(roll_rad * 0.5)
        w = cy * cp * cr + sy * sp * sr
        x = cy * sp * cr + sy * cp * sr
        y = sy * cp * cr - cy * sp * sr
        z = cy * cp * sr - sy * sp * cr
        mag = math.sqrt(w * w + x * x + y * y + z * z)
        if mag < 1e-12:
            return cls(1.0, 0.0, 0.0, 0.0)
        return cls(w / mag, x / mag, y / mag, z / mag)

    def rotate(self, v: Vec3) -> Vec3:
        tx = 2.0 * (self.y * v.z - self.z * v.y)
        ty = 2.0 * (self.z * v.x - self.x * v.z)
        tz = 2.0 * (self.x * v.y - self.y * v.x)
        return Vec3(
            v.x + self.w * tx + (self.y * tz - self.z * ty),
            v.y + self.w * ty + (self.z * tx - self.x * tz),
            v.z + self.w * tz + (self.x * ty - self.y * tx),
        )


@dataclass(frozen=True)
class Camera3D:
    position: Vec3
    yaw_rad: float = 0.0
    pitch_rad: float = 0.0
    focal_length_px: float = 620.0
    viewport_center_x: float = 640.0
    viewport_center_y: float = 360.0
    near_clip: float = 0.25
    far_clip: float = 500.0


@dataclass(frozen=True)
class SpherePrimitive:
    id: int
    group: BodyPartGroup
    local_center: Vec3
    radius: float


@dataclass(frozen=True)
class ProjectedSphere:
    id: int
    screen_x: float
    screen_y: float
    screen_radius: float
    view_depth: float
    visible: bool


def apply_head_stability_kinematics(
    group: BodyPartGroup,
    local_pos: Vec3,
    poodle_y_offset: float,
    rider_y_offset: float,
    rider_lean_rad: float,
) -> Vec3:
    if group == BodyPartGroup.RIDER_TORSO:
        c = math.cos(rider_lean_rad)
        s = math.sin(rider_lean_rad)
        ry = local_pos.y * c - local_pos.z * s
        rz = local_pos.y * s + local_pos.z * c
        return Vec3(local_pos.x, ry + poodle_y_offset + rider_y_offset, rz)
    return Vec3(local_pos.x, local_pos.y + poodle_y_offset, local_pos.z)


def project_sphere(
    cam: Camera3D,
    prim: SpherePrimitive,
    model_rot: Quat,
    model_origin: Vec3,
    poodle_y_offset: float,
    rider_y_offset: float,
    rider_lean_rad: float,
) -> ProjectedSphere:
    kin = apply_head_stability_kinematics(
        prim.group, prim.local_center, poodle_y_offset, rider_y_offset, rider_lean_rad
    )
    rot = model_rot.rotate(kin)
    dx = rot.x + model_origin.x - cam.position.x
    dy = rot.y + model_origin.y - cam.position.y
    dz = rot.z + model_origin.z - cam.position.z

    cy, sy = math.cos(-cam.yaw_rad), math.sin(-cam.yaw_rad)
    vx1 = dx * cy - dz * sy
    vz1 = dx * sy + dz * cy

    cp, sp = math.cos(-cam.pitch_rad), math.sin(-cam.pitch_rad)
    vy = dy * cp - vz1 * sp
    vz = dy * sp + vz1 * cp

    if vz <= cam.near_clip or vz >= cam.far_clip:
        return ProjectedSphere(prim.id, 0.0, 0.0, 0.0, vz, False)

    inv_z = cam.focal_length_px / vz
    sr = prim.radius * inv_z
    return ProjectedSphere(
        id=prim.id,
        screen_x=cam.viewport_center_x + vx1 * inv_z,
        screen_y=cam.viewport_center_y - vy * inv_z,
        screen_radius=sr,
        view_depth=vz,
        visible=sr > 0.25,
    )


def sort_back_to_front(spheres: List[ProjectedSphere]) -> List[ProjectedSphere]:
    return sorted(spheres, key=lambda s: s.view_depth, reverse=True)
