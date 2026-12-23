# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Priority-Layered Surface Coordinate Resolver Kernel (Python 3)."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Optional


class SurfaceMaterial(IntEnum):
    HARDWOOD = 0
    POLISHED_MARBLE = 1
    PORCELAIN_TILE = 2
    PLUSH_CARPET = 3
    AREA_RUG = 4
    LIMESTONE = 5
    WET_TILE = 6
    STEEL_GRATE = 7
    CONCRETE = 8
    DAMP_EARTH = 9
    SHORT_GRASS = 10
    TALL_MEADOW = 11
    GRAVEL = 12
    WET_MUD = 13
    PACKED_DIRT = 14
    FINE_SAND = 15
    COBBLESTONE = 16
    ASPHALT = 17
    TIMBER_DECK = 18
    WOODEN_BRIDGE = 19
    BRICK_PAVER = 20
    SLATE = 21
    SNOW = 22
    ICE = 23
    SHALLOW_WATER = 24
    PUDDLE = 25
    STONE_STEPS = 26
    RUBBER_MAT = 27
    MOSS = 28
    STRAW = 29
    CLAY = 30
    SYNTHETIC_TURF = 31


FRICTION_MU = (
    0.58, 0.42, 0.48, 0.85, 0.80, 0.68, 0.26, 0.62,
    0.72, 0.66, 0.74, 0.78, 0.55, 0.34, 0.69, 0.52,
    0.70, 0.76, 0.64, 0.66, 0.71, 0.63, 0.30, 0.10,
    0.38, 0.32, 0.73, 0.92, 0.68, 0.54, 0.60, 0.82,
)

RESTITUTION_E = (
    0.42, 0.56, 0.52, 0.14, 0.18, 0.50, 0.48, 0.46,
    0.54, 0.16, 0.22, 0.18, 0.24, 0.08, 0.28, 0.12,
    0.51, 0.49, 0.38, 0.40, 0.48, 0.53, 0.10, 0.58,
    0.06, 0.09, 0.52, 0.65, 0.15, 0.11, 0.20, 0.36,
)


@dataclass(frozen=True)
class SurfaceZone:
    area_id: int
    priority: int
    is_circle: bool
    material: SurfaceMaterial
    indoor: bool
    x0: float
    y0: float
    x1: float
    y1: float


@dataclass(frozen=True)
class SurfaceQueryResult:
    material: SurfaceMaterial
    indoor: bool
    matched_zone_index: Optional[int]
    edge_distance_ft: float
    friction_mu: float
    restitution_e: float


class SurfaceBlueprintMap:
    def __init__(self) -> None:
        self.defaults = [SurfaceMaterial.HARDWOOD] * 16
        self.indoors = [True] * 16
        self.defaults[0] = SurfaceMaterial.POLISHED_MARBLE
        self.defaults[3] = SurfaceMaterial.PORCELAIN_TILE
        self.defaults[4], self.indoors[4] = SurfaceMaterial.PACKED_DIRT, False
        self.defaults[5], self.indoors[5] = SurfaceMaterial.SHORT_GRASS, False
        self.defaults[6] = SurfaceMaterial.LIMESTONE
        self.defaults[7] = SurfaceMaterial.PLUSH_CARPET
        self.defaults[8], self.indoors[8] = SurfaceMaterial.SHORT_GRASS, False
        self.defaults[9], self.indoors[9] = SurfaceMaterial.COBBLESTONE, False
        self.zones: List[SurfaceZone] = []

    def add_rect(self, area_id: int, priority: int, mat: SurfaceMaterial, indoor: bool,
                 min_x: float, min_y: float, max_x: float, max_y: float) -> int:
        self.zones.append(SurfaceZone(area_id, priority, False, mat, indoor,
                                      min(min_x, max_x), min(min_y, max_y), max(min_x, max_x), max(min_y, max_y)))
        return len(self.zones) - 1

    def add_circle(self, area_id: int, priority: int, mat: SurfaceMaterial, indoor: bool,
                   cx: float, cy: float, radius: float) -> int:
        self.zones.append(SurfaceZone(area_id, priority, True, mat, indoor, cx, cy, max(0.01, radius), 0.0))
        return len(self.zones) - 1

    def resolve(self, area_id: int, x_ft: float, y_ft: float) -> SurfaceQueryResult:
        safe = area_id if 0 <= area_id < 16 else 0
        mat, indoor, matched, edge_dist, best_prio = self.defaults[safe], self.indoors[safe], None, 1000.0, -10**9
        for i, z in enumerate(self.zones):
            if z.area_id != area_id or z.priority < best_prio:
                continue
            if not z.is_circle:
                if z.x0 <= x_ft <= z.x1 and z.y0 <= y_ft <= z.y1:
                    best_prio, mat, indoor, matched = z.priority, z.material, z.indoor, i
                    edge_dist = min(x_ft - z.x0, z.x1 - x_ft, y_ft - z.y0, z.y1 - y_ft)
            else:
                d = math.hypot(x_ft - z.x0, y_ft - z.y0)
                if d <= z.x1:
                    best_prio, mat, indoor, matched, edge_dist = z.priority, z.material, z.indoor, i, z.x1 - d
        return SurfaceQueryResult(mat, indoor, matched, edge_dist, FRICTION_MU[int(mat)], RESTITUTION_E[int(mat)])
