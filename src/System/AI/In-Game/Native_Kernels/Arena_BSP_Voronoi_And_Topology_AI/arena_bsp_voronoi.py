# SPDX-License-Identifier: GPL-3.0-or-later
"""Arena BSP Subdivider, Lloyd-Relaxed Voronoi Planner & Inspiration Policy Filter."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import List, Tuple

MAX_ROOMS: int = 32
MAX_SEEDS: int = 24
MIN_PATH_WIDTH_FT: float = 12.0
MIN_ARCH_CLEARANCE_FT: float = 14.0
BLOCKED_COUNTRIES: Tuple[str, ...] = (
    "iran",
    "russia",
    "russian federation",
    "north korea",
    "dprk",
    "saudi arabia",
)


class TopologyMode(IntEnum):
    PATH = 0
    EXPLORATORY = 1
    DUAL_HYBRID = 2
    TUNNEL_PATH = 3
    BRIDGE_CONNECTOR = 4
    TERRACED_SANCTUARY = 5


@dataclass(frozen=True)
class Rect2D:
    x: float
    y: float
    w: float
    h: float


@dataclass
class Point2D:
    x: float
    y: float


@dataclass(frozen=True)
class BspPlan:
    rooms: List[Rect2D]
    total_room_area_ft2: float
    coverage_ratio: float


@dataclass(frozen=True)
class TopologyAudit:
    valid: bool
    path_width_ok: bool
    bridge_span_ok: bool
    arch_clearance_ok: bool
    bridge_length_ft: float


def xorshift64(state: int) -> Tuple[int, int]:
    x = (state & 0xFFFFFFFFFFFFFFFF) if state != 0 else 0x2545F4914F6CDD1D
    x ^= (x >> 12) & 0xFFFFFFFFFFFFFFFF
    x ^= (x << 25) & 0xFFFFFFFFFFFFFFFF
    x ^= (x >> 27) & 0xFFFFFFFFFFFFFFFF
    out = (x * 2685821657736338717) & 0xFFFFFFFFFFFFFFFF
    return x, out


def generate_bsp(arena_w: float, arena_h: float, min_room: float = 24.0, max_depth: int = 4, seed: int = 1) -> BspPlan:
    if not (math.isfinite(arena_w) and math.isfinite(arena_h)) or arena_w <= 0.0 or arena_h <= 0.0:
        return BspPlan([], 0.0, 0.0)
    mr = min_room if math.isfinite(min_room) and min_room >= 8.0 else 24.0
    rng = [seed if seed != 0 else 0x517CC1B727220A95]
    rooms: List[Rect2D] = []

    def rand_unit() -> float:
        rng[0], val = xorshift64(rng[0])
        return (val >> 11) / 9007199254740992.0

    def split(r: Rect2D, depth: int) -> None:
        if len(rooms) >= MAX_ROOMS:
            return
        can_x = r.w >= mr * 2.2
        can_y = r.h >= mr * 2.2
        if depth <= 0 or (not can_x and not can_y) or len(rooms) + 1 >= MAX_ROOMS:
            pad = mr * 0.08
            rw, rh = r.w - pad * 2.0, r.h - pad * 2.0
            if rw > 2.0 and rh > 2.0:
                rooms.append(Rect2D(r.x + pad, r.y + pad, rw, rh))
            return
        if can_x and can_y:
            split_v = True if r.w > r.h * 1.15 else (False if r.h > r.w * 1.15 else rand_unit() < 0.5)
        else:
            split_v = can_x
        frac = 0.35 + rand_unit() * 0.30
        if split_v:
            cut = max(mr, min(r.w - mr, r.w * frac))
            split(Rect2D(r.x, r.y, cut, r.h), depth - 1)
            split(Rect2D(r.x + cut, r.y, r.w - cut, r.h), depth - 1)
        else:
            cut = max(mr, min(r.h - mr, r.h * frac))
            split(Rect2D(r.x, r.y, r.w, cut), depth - 1)
            split(Rect2D(r.x, r.y + cut, r.w, r.h - cut), depth - 1)

    split(Rect2D(0.0, 0.0, arena_w, arena_h), max(0, min(5, max_depth)))
    total = sum(rm.w * rm.h for rm in rooms)
    return BspPlan(rooms, total, total / (arena_w * arena_h))


def lloyd_voronoi(seeds: List[Point2D], arena_w: float, arena_h: float, grid_res: int = 24, iterations: int = 4) -> int:
    if not seeds or len(seeds) > MAX_SEEDS or arena_w <= 0.0 or arena_h <= 0.0:
        return 0
    res = max(8, min(48, grid_res))
    iters = max(0, min(16, iterations))
    n = len(seeds)
    for _ in range(iters):
        sx = [0.0] * n
        sy = [0.0] * n
        cnt = [0] * n
        for gy in range(res):
            py = (gy + 0.5) * arena_h / res
            for gx in range(res):
                px = (gx + 0.5) * arena_w / res
                best = 0
                best_d2 = math.inf
                for s, pt in enumerate(seeds):
                    d2 = (px - pt.x) ** 2 + (py - pt.y) ** 2
                    if d2 < best_d2:
                        best_d2 = d2
                        best = s
                sx[best] += px
                sy[best] += py
                cnt[best] += 1
        for s in range(n):
            if cnt[s] > 0:
                seeds[s].x = sx[s] / cnt[s]
                seeds[s].y = sy[s] / cnt[s]
    return iters


def audit_topology(
    mode: TopologyMode,
    corridor_width_ft: float,
    ceiling_height_ft: float,
    river_y0: float,
    river_y1: float,
    bridge_y0: float,
    bridge_y1: float,
) -> TopologyAudit:
    path_ok = math.isfinite(corridor_width_ft) and corridor_width_ft >= MIN_PATH_WIDTH_FT
    arch_ok = mode != TopologyMode.TUNNEL_PATH or (math.isfinite(ceiling_height_ft) and ceiling_height_ft >= MIN_ARCH_CLEARANCE_FT)
    bridge_ok = True
    bridge_len = 0.0
    if mode in (TopologyMode.BRIDGE_CONNECTOR, TopologyMode.DUAL_HYBRID):
        if all(math.isfinite(v) for v in (river_y0, river_y1, bridge_y0, bridge_y1)) and river_y1 > river_y0:
            bridge_len = bridge_y1 - bridge_y0
            bridge_ok = bridge_y0 <= river_y0 and bridge_y1 >= river_y1 and bridge_len > 0.0
        else:
            bridge_ok = False
    return TopologyAudit(path_ok and arch_ok and bridge_ok, path_ok, bridge_ok, arch_ok, bridge_len)


def inspiration_country_allowed(country_name: str) -> bool:
    cleaned = country_name.strip().lower()
    if not cleaned:
        return False
    return not any(b in cleaned for b in BLOCKED_COUNTRIES)
