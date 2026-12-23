# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (Python 3)."""

from dataclasses import dataclass
import math
from typing import Dict, List, Sequence, Tuple

DEFAULT_CELL_SIZE_FT = 16.0
TEAROOM_DOOR_MIN_FT = 30.0
TEAROOM_DOOR_MAX_FT = 40.0
TEAROOM_CORRIDOR_Y_FT = 200.0


@dataclass(frozen=True)
class Aabb:
    min_x: float
    min_y: float
    max_x: float
    max_y: float
    id: int = 0
    flags: int = 0


@dataclass(frozen=True)
class Obb:
    cx: float
    cy: float
    half_w: float
    half_h: float
    angle_rad: float


@dataclass(frozen=True)
class Contact:
    hit: bool = False
    penetration: float = 0.0
    nx: float = 0.0
    ny: float = 0.0
    mtv_x: float = 0.0
    mtv_y: float = 0.0
    toi: float = 1.0


@dataclass(frozen=True)
class TeaRoomAudit:
    east_door_valid: bool
    south_door_valid: bool
    y200_path_clear: bool
    blocking_obstacle_id: int = -1


def circle_vs_aabb(cx: float, cy: float, radius: float, box: Aabb) -> Contact:
    if radius <= 0.0 or not (math.isfinite(cx) and math.isfinite(cy)):
        return Contact()
    clx = max(box.min_x, min(box.max_x, cx))
    cly = max(box.min_y, min(box.max_y, cy))
    dx, dy = cx - clx, cy - cly
    dsq = dx * dx + dy * dy
    if dsq >= radius * radius:
        return Contact()
    if dsq > 1e-12:
        dist = math.sqrt(dsq)
        nx, ny, pen = dx / dist, dy / dist, radius - dist
    else:
        dl, dr = abs(cx - box.min_x), abs(box.max_x - cx)
        db, dt = abs(cy - box.min_y), abs(box.max_y - cy)
        min_d, nx, ny = dl, -1.0, 0.0
        if dr < min_d:
            min_d, nx, ny = dr, 1.0, 0.0
        if db < min_d:
            min_d, nx, ny = db, 0.0, -1.0
        if dt < min_d:
            min_d, nx, ny = dt, 0.0, 1.0
        pen = radius + min_d
    return Contact(True, pen, nx, ny, nx * pen, ny * pen, 0.0)


def circle_vs_obb(cx: float, cy: float, radius: float, obb: Obb) -> Contact:
    c, s = math.cos(-obb.angle_rad), math.sin(-obb.angle_rad)
    rx, ry = cx - obb.cx, cy - obb.cy
    lc = circle_vs_aabb(rx * c - ry * s, rx * s + ry * c, radius,
                        Aabb(-obb.half_w, -obb.half_h, obb.half_w, obb.half_h))
    if not lc.hit:
        return lc
    wc, ws = math.cos(obb.angle_rad), math.sin(obb.angle_rad)
    nx, ny = lc.nx * wc - lc.ny * ws, lc.nx * ws + lc.ny * wc
    return Contact(True, lc.penetration, nx, ny, nx * lc.penetration, ny * lc.penetration, 0.0)


def audit_tearoom_clearance(tables: Sequence[Aabb], east_door_ft: float, south_door_ft: float,
                            rider_radius_ft: float = 2.5) -> TeaRoomAudit:
    east_ok = TEAROOM_DOOR_MIN_FT <= east_door_ft <= TEAROOM_DOOR_MAX_FT
    south_ok = TEAROOM_DOOR_MIN_FT <= south_door_ft <= TEAROOM_DOOR_MAX_FT
    band = max(0.5, rider_radius_ft)
    min_y, max_y = TEAROOM_CORRIDOR_Y_FT - band, TEAROOM_CORRIDOR_Y_FT + band
    for t in tables:
        if t.max_y > min_y and t.min_y < max_y:
            return TeaRoomAudit(east_ok, south_ok, False, t.id)
    return TeaRoomAudit(east_ok, south_ok, True, -1)


class SpatialHashGrid:
    def __init__(self, cell_size_ft: float = DEFAULT_CELL_SIZE_FT) -> None:
        self.cell_size_ft = max(2.0, cell_size_ft)
        self.obstacles: List[Aabb] = []
        self.cells: Dict[Tuple[int, int], List[int]] = {}

    def insert(self, box: Aabb) -> int:
        idx = len(self.obstacles)
        self.obstacles.append(box)
        x0, y0 = math.floor(box.min_x / self.cell_size_ft), math.floor(box.min_y / self.cell_size_ft)
        x1, y1 = math.floor(box.max_x / self.cell_size_ft), math.floor(box.max_y / self.cell_size_ft)
        for gy in range(y0, y1 + 1):
            for gx in range(x0, x1 + 1):
                self.cells.setdefault((gx, gy), []).append(idx)
        return idx

    def query(self, min_x: float, min_y: float, max_x: float, max_y: float) -> List[int]:
        seen = set()
        out: List[int] = []
        x0, y0 = math.floor(min_x / self.cell_size_ft), math.floor(min_y / self.cell_size_ft)
        x1, y1 = math.floor(max_x / self.cell_size_ft), math.floor(max_y / self.cell_size_ft)
        for gy in range(y0, y1 + 1):
            for gx in range(x0, x1 + 1):
                for idx in self.cells.get((gx, gy), ()):
                    if idx not in seen:
                        seen.add(idx)
                        o = self.obstacles[idx]
                        if o.max_x >= min_x and o.min_x <= max_x and o.max_y >= min_y and o.min_y <= max_y:
                            out.append(idx)
        return out

    def resolve_wall_slide(self, sx: float, sy: float, dx: float, dy: float, radius: float, max_iters: int = 4) -> Tuple[float, float]:
        px, py = sx + dx, sy + dy
        for _ in range(max(1, min(8, max_iters))):
            any_hit = False
            for idx in self.query(px - radius - 1.0, py - radius - 1.0, px + radius + 1.0, py + radius + 1.0):
                c = circle_vs_aabb(px, py, radius, self.obstacles[idx])
                if c.hit:
                    px += c.mtv_x
                    py += c.mtv_y
                    any_hit = True
            if not any_hit:
                break
        return px, py
