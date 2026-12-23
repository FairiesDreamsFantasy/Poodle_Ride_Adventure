# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import IntEnum
import math
from typing import List, Tuple

DEFAULT_BUDGET_BYTES: int = 96 * 1024 * 1024


class SectorState(IntEnum):
    UNLOADED = 0
    QUEUED = 1
    RESIDENT = 2
    PINNED = 3


def _part1by1(n: int) -> int:
    x = n & 0xFFFFFFFF
    x = (x | (x << 16)) & 0x0000FFFF0000FFFF
    x = (x | (x << 8)) & 0x00FF00FF00FF00FF
    x = (x | (x << 4)) & 0x0F0F0F0F0F0F0F0F
    x = (x | (x << 2)) & 0x3333333333333333
    x = (x | (x << 1)) & 0x5555555555555555
    return x


def _compact1by1(x: int) -> int:
    x &= 0x5555555555555555
    x = (x | (x >> 1)) & 0x3333333333333333
    x = (x | (x >> 2)) & 0x0F0F0F0F0F0F0F0F
    x = (x | (x >> 4)) & 0x00FF00FF00FF00FF
    x = (x | (x >> 8)) & 0x0000FFFF0000FFFF
    x = (x | (x >> 16)) & 0x00000000FFFFFFFF
    return x


def morton_encode(gx: int, gy: int) -> int:
    return _part1by1(gx) | (_part1by1(gy) << 1)


def morton_decode(code: int) -> Tuple[int, int]:
    return _compact1by1(code), _compact1by1(code >> 1)


@dataclass(frozen=True)
class Aabb2D:
    min_x: float
    min_y: float
    max_x: float
    max_y: float

    @property
    def center(self) -> Tuple[float, float]:
        return 0.5 * (self.min_x + self.max_x), 0.5 * (self.min_y + self.max_y)

    def distance_to(self, px: float, py: float) -> float:
        dx = self.min_x - px if px < self.min_x else (px - self.max_x if px > self.max_x else 0.0)
        dy = self.min_y - py if py < self.min_y else (py - self.max_y if py > self.max_y else 0.0)
        return math.hypot(dx, dy)


@dataclass(frozen=True)
class PortalAperture:
    portal_id: int
    from_sector: int
    to_sector: int
    ax: float
    ay: float
    bx: float
    by: float
    is_open: bool = True


@dataclass
class SectorRecord:
    sector_id: int
    level_index: int
    morton_key: int
    bounds: Aabb2D
    footprint_bytes: int
    last_touch_tick: int = 0
    priority_score: float = 0.0
    state: SectorState = SectorState.UNLOADED
    discovered: bool = False
    visible_now: bool = False


@dataclass(frozen=True)
class ObserverPose:
    x: float
    y: float
    vx: float
    vy: float
    heading_rad: float
    fov_rad: float = math.pi * 0.5
    max_view_dist: float = 240.0
    lookahead_sec: float = 1.5
    current_level: int = 0
    tick: int = 0


@dataclass
class StreamPlan:
    load_ids: List[int] = field(default_factory=list)
    evict_ids: List[int] = field(default_factory=list)
    projected_bytes: int = 0
    visible_count: int = 0
    discovered_count: int = 0


class SpatialPreloaderEngine:
    def __init__(self, budget_bytes: int = DEFAULT_BUDGET_BYTES) -> None:
        self.budget_bytes: int = budget_bytes if budget_bytes > 0 else DEFAULT_BUDGET_BYTES
        self.sectors: List[SectorRecord] = []
        self.portals: List[PortalAperture] = []
        self.resident_bytes: int = 0
        self.eviction_events: int = 0

    def register_sector(
        self,
        sector_id: int,
        level_index: int,
        bounds: Aabb2D,
        footprint_bytes: int,
        pin_level_zero: bool = True,
    ) -> bool:
        if bounds.max_x < bounds.min_x or bounds.max_y < bounds.min_y:
            return False
        if any(s.sector_id == sector_id for s in self.sectors):
            return False
        cx, cy = bounds.center
        gx = int(cx + 32768.0) if cx >= -32768.0 else 0
        gy = int(cy + 32768.0) if cy >= -32768.0 else 0
        pinned = pin_level_zero and level_index == 0
        if pinned:
            self.resident_bytes += footprint_bytes
        self.sectors.append(
            SectorRecord(
                sector_id=sector_id,
                level_index=level_index,
                morton_key=morton_encode(gx, gy),
                bounds=bounds,
                footprint_bytes=footprint_bytes,
                state=SectorState.PINNED if pinned else SectorState.UNLOADED,
            )
        )
        return True

    def register_portal(self, portal: PortalAperture) -> None:
        self.portals.append(portal)

    def is_in_frustum(self, bounds: Aabb2D, obs: ObserverPose) -> bool:
        dist = bounds.distance_to(obs.x, obs.y)
        if dist <= 1e-6:
            return True
        if dist > obs.max_view_dist:
            return False
        fx = math.cos(obs.heading_rad)
        fy = math.sin(obs.heading_rad)
        cos_limit = math.cos(0.5 * obs.fov_rad)
        for x, y in (
            (bounds.min_x, bounds.min_y),
            (bounds.max_x, bounds.min_y),
            (bounds.max_x, bounds.max_y),
            (bounds.min_x, bounds.max_y),
        ):
            vx, vy = x - obs.x, y - obs.y
            length = math.hypot(vx, vy)
            if length <= 1e-6:
                return True
            if ((vx * fx + vy * fy) / length) >= cos_limit and length <= obs.max_view_dist * 1.25:
                return True
        cx0, cy0 = bounds.center
        cx, cy = cx0 - obs.x, cy0 - obs.y
        clen = math.hypot(cx, cy)
        return clen > 1e-6 and ((cx * fx + cy * fy) / clen) >= cos_limit

    def is_portal_visible(self, portal: PortalAperture, obs: ObserverPose) -> bool:
        if not portal.is_open:
            return False
        dx = 0.5 * (portal.ax + portal.bx) - obs.x
        dy = 0.5 * (portal.ay + portal.by) - obs.y
        dist = math.hypot(dx, dy)
        if dist > obs.max_view_dist:
            return False
        if dist <= 4.0:
            return True
        dot = (dx * math.cos(obs.heading_rad) + dy * math.sin(obs.heading_rad)) / dist
        return dot >= math.cos(0.55 * obs.fov_rad)

    def score_sector(self, sec: SectorRecord, obs: ObserverPose, portal_reachable: bool) -> float:
        if sec.level_index != obs.current_level:
            return 10.0 if sec.state == SectorState.PINNED else 0.01
        d_now = sec.bounds.distance_to(obs.x, obs.y)
        d_fut = sec.bounds.distance_to(obs.x + obs.vx * obs.lookahead_sec, obs.y + obs.vy * obs.lookahead_sec)
        scale = max(obs.max_view_dist, 10.0)
        prox = math.exp(-d_now / (0.45 * scale))
        pred = math.exp(-d_fut / (0.35 * scale))
        cx0, cy0 = sec.bounds.center
        cx, cy = cx0 - obs.x, cy0 - obs.y
        clen = math.hypot(cx, cy)
        heading = (
            0.5 + 0.5 * ((cx * math.cos(obs.heading_rad) + cy * math.sin(obs.heading_rad)) / clen)
            if clen > 1e-6
            else 0.5
        )
        p_bonus = 1.35 if portal_reachable else 1.0
        pin_bonus = 2.0 if sec.state == SectorState.PINNED else 1.0
        return (0.45 * prox + 0.40 * pred + 0.15 * heading) * p_bonus * pin_bonus * 100.0

    def step(self, obs: ObserverPose, max_loads_per_tick: int = 2) -> StreamPlan:
        plan = StreamPlan()
        candidates: List[SectorRecord] = []

        for sec in self.sectors:
            portal_ok = any(
                (p.to_sector == sec.sector_id or p.from_sector == sec.sector_id) and self.is_portal_visible(p, obs)
                for p in self.portals
            )
            vis = sec.level_index == obs.current_level and (self.is_in_frustum(sec.bounds, obs) or portal_ok)
            sec.visible_now = vis
            if vis:
                plan.visible_count += 1
                sec.last_touch_tick = obs.tick
                if sec.bounds.distance_to(obs.x, obs.y) <= 24.0:
                    sec.discovered = True
            if sec.discovered:
                plan.discovered_count += 1
            sec.priority_score = self.score_sector(sec, obs, portal_ok)
            if sec.state == SectorState.UNLOADED and sec.priority_score >= 38.0:
                candidates.append(sec)

        candidates.sort(key=lambda s: s.priority_score, reverse=True)
        cap = max_loads_per_tick if max_loads_per_tick > 0 else 2

        for target in candidates:
            if len(plan.load_ids) >= cap:
                break
            while self.resident_bytes + target.footprint_bytes > self.budget_bytes:
                evictable = [s for s in self.sectors if s.state == SectorState.RESIDENT and not s.visible_now]
                if not evictable:
                    break
                victim = min(evictable, key=lambda s: (s.last_touch_tick, s.priority_score))
                victim.state = SectorState.UNLOADED
                self.resident_bytes = max(0, self.resident_bytes - victim.footprint_bytes)
                self.eviction_events += 1
                plan.evict_ids.append(victim.sector_id)

            if self.resident_bytes + target.footprint_bytes <= self.budget_bytes:
                target.state = SectorState.RESIDENT
                target.last_touch_tick = obs.tick
                self.resident_bytes += target.footprint_bytes
                plan.load_ids.append(target.sector_id)

        plan.projected_bytes = self.resident_bytes
        return plan

    def discovery_ratio(self, level_index: int) -> float:
        level_secs = [s for s in self.sectors if s.level_index == level_index]
        if not level_secs:
            return 0.0
        return sum(1 for s in level_secs if s.discovered) / float(len(level_secs))
