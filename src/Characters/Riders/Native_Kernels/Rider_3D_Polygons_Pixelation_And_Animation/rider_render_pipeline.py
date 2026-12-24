# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum
from typing import Sequence


class RiderCategory(IntEnum):
    PRIMARY_BABYLON_FREE = 0
    UNCATEGORIZED_PRESERVED = 1
    BABYLONIAN_QUARANTINED = 2


@dataclass(frozen=True)
class Vec3:
    x: float
    y: float
    z: float


@dataclass(frozen=True)
class Vec2:
    x: float
    y: float


@dataclass(frozen=True)
class RenderProjectionInput:
    world_point: Vec3
    camera_origin: Vec3
    yaw_rad: float
    pitch_rad: float
    focal_length_px: float
    viewport_center_x: float
    viewport_center_y: float
    pixel_grid_size: float


@dataclass(frozen=True)
class ProjectedPixelPoint:
    screen_x: float
    screen_y: float
    quantized_x: float
    quantized_y: float
    camera_depth: float
    in_front_of_camera: bool


@dataclass(frozen=True)
class PhilipGeometrySpec:
    canonical_id: str
    preserved_category: RiderCategory
    is_babylon_free: bool
    camera_height_offset: float
    eye_level_offset: float
    field_of_view_deg: float


def _quantize_to_pixel_grid(v: float, grid: float) -> float:
    g = max(1.0, grid)
    return math.floor(v / g + 0.5) * g


def project_and_pixelate(inp: RenderProjectionInput) -> ProjectedPixelPoint:
    dx = inp.world_point.x - inp.camera_origin.x
    dy = inp.world_point.y - inp.camera_origin.y
    dz = inp.world_point.z - inp.camera_origin.z

    cos_y = math.cos(inp.yaw_rad)
    sin_y = math.sin(inp.yaw_rad)
    cos_p = math.cos(inp.pitch_rad)
    sin_p = math.sin(inp.pitch_rad)

    vx = dx * cos_y - dz * sin_y
    vz_yaw = dx * sin_y + dz * cos_y
    vy = dy * cos_p - vz_yaw * sin_p
    vz = dy * sin_p + vz_yaw * cos_p

    if vz <= 0.1:
        return ProjectedPixelPoint(0.0, 0.0, 0.0, 0.0, vz, False)

    f = max(50.0, inp.focal_length_px)
    sx = inp.viewport_center_x + (vx / vz) * f
    sy = inp.viewport_center_y - (vy / vz) * f
    return ProjectedPixelPoint(
        screen_x=sx,
        screen_y=sy,
        quantized_x=_quantize_to_pixel_grid(sx, inp.pixel_grid_size),
        quantized_y=_quantize_to_pixel_grid(sy, inp.pixel_grid_size),
        camera_depth=vz,
        in_front_of_camera=True,
    )


def polygon_signed_area(vertices: Sequence[Vec2]) -> float:
    n = len(vertices)
    if n < 3:
        return 0.0
    twice = 0.0
    for i in range(n):
        j = (i + 1) % n
        twice += vertices[i].x * vertices[j].y - vertices[j].x * vertices[i].y
    return 0.5 * twice


def is_ccw_winding(vertices: Sequence[Vec2]) -> bool:
    return polygon_signed_area(vertices) > 1e-9


def blend_limb_angle_deg(
    base_deg: float,
    stride_amp_deg: float,
    phase_rad: float,
    lean_01: float,
) -> float:
    l = max(0.0, min(1.0, lean_01))
    return base_deg + stride_amp_deg * math.sin(phase_rad) + l * 14.0


def get_philip_preserved_spec() -> PhilipGeometrySpec:
    return PhilipGeometrySpec(
        canonical_id="philip",
        preserved_category=RiderCategory.UNCATEGORIZED_PRESERVED,
        is_babylon_free=False,
        camera_height_offset=66.0,
        eye_level_offset=3.5,
        field_of_view_deg=95.0,
    )
