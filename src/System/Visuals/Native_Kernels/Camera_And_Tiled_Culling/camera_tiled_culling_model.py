# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Model (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
import math
from typing import List


ARCH_TILE_SIZE_FT = 16.0
DEFAULT_SPRING_OMEGA = 8.5


@dataclass(frozen=True)
class WorldAabb:
    min_x: float
    min_y: float
    max_x: float
    max_y: float

    def intersects(self, other: "WorldAabb") -> bool:
        return (
            self.min_x <= other.max_x
            and self.max_x >= other.min_x
            and self.min_y <= other.max_y
            and self.max_y >= other.min_y
        )

    def intersects_circle(self, cx: float, cy: float, radius: float) -> bool:
        r = max(0.0, radius)
        px = max(self.min_x, min(self.max_x, cx))
        py = max(self.min_y, min(self.max_y, cy))
        dx = cx - px
        dy = cy - py
        return (dx * dx + dy * dy) <= (r * r)


@dataclass(frozen=True)
class TileWindow:
    min_tile_x: int
    max_tile_x: int
    min_tile_y: int
    max_tile_y: int
    visible_count: int


@dataclass
class SpringCameraModel:
    pos_x: float = 0.0
    pos_y: float = 0.0
    vel_x: float = 0.0
    vel_y: float = 0.0
    zoom_px_per_ft: float = 18.0
    omega_rad_s: float = DEFAULT_SPRING_OMEGA

    @staticmethod
    def _step_axis(pos: float, vel: float, target: float, omega: float, dt: float) -> tuple[float, float]:
        x0 = pos - target
        decay = math.exp(-omega * dt)
        c1 = x0
        c2 = vel + omega * x0
        new_pos = target + (c1 + c2 * dt) * decay
        new_vel = (c2 - omega * (c1 + c2 * dt)) * decay
        return new_pos, new_vel

    def step(self, target_x: float, target_y: float, dt_sec: float) -> None:
        dt = max(0.0, min(0.25, dt_sec))
        omega = max(0.5, self.omega_rad_s)
        self.pos_x, self.vel_x = self._step_axis(self.pos_x, self.vel_x, target_x, omega, dt)
        self.pos_y, self.vel_y = self._step_axis(self.pos_y, self.vel_y, target_y, omega, dt)

    def view_bounds(self, vp_w_px: float, vp_h_px: float, pad_ft: float = 0.0) -> WorldAabb:
        pad = max(0.0, pad_ft)
        zoom = max(1.0, self.zoom_px_per_ft)
        half_w = (vp_w_px * 0.5) / zoom + pad
        half_h = (vp_h_px * 0.5) / zoom + pad
        return WorldAabb(
            self.pos_x - half_w,
            self.pos_y - half_h,
            self.pos_x + half_w,
            self.pos_y + half_h,
        )


def compute_tile_window(
    view: WorldAabb,
    tile_size_ft: float,
    world_min_x: int,
    world_max_x: int,
    world_min_y: int,
    world_max_y: int,
) -> TileWindow:
    tile = max(0.5, tile_size_ft)
    tx0 = max(world_min_x, int(math.floor(view.min_x / tile)))
    tx1 = min(world_max_x, int(math.floor(view.max_x / tile)))
    ty0 = max(world_min_y, int(math.floor(view.min_y / tile)))
    ty1 = min(world_max_y, int(math.floor(view.max_y / tile)))
    count = (tx1 - tx0 + 1) * (ty1 - ty0 + 1) if (tx1 >= tx0 and ty1 >= ty0) else 0
    return TileWindow(tx0, tx1, ty0, ty1, count)


def portrait_camera_zoom(base_zoom: float, vp_w: float, vp_h: float, retro_upper: bool) -> float:
    min_dim = min(max(64.0, vp_w), max(64.0, vp_h))
    factor = 0.92 if retro_upper else 1.05
    return max(6.0, min(48.0, max(1.0, base_zoom) * (min_dim / 720.0) * factor))


def cull_aabb_batch(view: WorldAabb, items: List[WorldAabb]) -> List[int]:
    return [i for i, item in enumerate(items) if view.intersects(item)]
