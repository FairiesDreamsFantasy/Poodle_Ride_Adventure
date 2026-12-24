# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (Python 3)."""

from __future__ import annotations

import heapq
import math
from dataclasses import dataclass
from typing import List, Sequence, Tuple

CEDELLA_DEG_PER_SEC = 180.0
SECTOR_STEP_DEG = 45.0
SKY_RAMP_WIDTH_FT = 19.5
SQRT2 = math.sqrt(2.0)


@dataclass(frozen=True)
class GridPoint:
    x: int
    y: int


@dataclass(frozen=True)
class PathResult:
    found: bool
    expanded_nodes: int
    total_cost: float
    path: Tuple[GridPoint, ...]


@dataclass(frozen=True)
class SteeringState:
    heading_deg: float
    sector_index: int
    announce_sector_change: bool
    vel_x: float
    vel_y: float


@dataclass(frozen=True)
class ObstacleCircle:
    center_x: float
    center_y: float
    radius_ft: float


class NavGridPlanner:
    """8-directional octile A* pathfinder with corner-cutting guard & Cedella steering."""

    def __init__(self, width: int, height: int) -> None:
        self._width = max(1, width)
        self._height = max(1, height)
        self._blocked = [False] * (self._width * self._height)

    def set_blocked(self, x: int, y: int, blocked: bool) -> None:
        if 0 <= x < self._width and 0 <= y < self._height:
            self._blocked[y * self._width + x] = blocked

    def is_walkable(self, x: int, y: int) -> bool:
        return 0 <= x < self._width and 0 <= y < self._height and not self._blocked[y * self._width + x]

    @staticmethod
    def octile_heuristic(a: GridPoint, b: GridPoint) -> float:
        dx = abs(b.x - a.x)
        dy = abs(b.y - a.y)
        return max(dx, dy) + (SQRT2 - 1.0) * min(dx, dy)

    def has_line_of_sight(self, a: GridPoint, b: GridPoint) -> bool:
        x0, y0 = a.x, a.y
        dx = abs(b.x - a.x)
        dy = abs(b.y - a.y)
        sx = 1 if a.x < b.x else -1
        sy = 1 if a.y < b.y else -1
        err = dx - dy
        while True:
            if not self.is_walkable(x0, y0):
                return False
            if x0 == b.x and y0 == b.y:
                return True
            e2 = 2 * err
            step_x = e2 > -dy
            step_y = e2 < dx
            if step_x and step_y:
                if not self.is_walkable(x0 + sx, y0) or not self.is_walkable(x0, y0 + sy):
                    return False
            if step_x:
                err -= dy
                x0 += sx
            if step_y:
                err += dx
                y0 += sy

    def find_path(self, start: GridPoint, goal: GridPoint) -> PathResult:
        if not self.is_walkable(start.x, start.y) or not self.is_walkable(goal.x, goal.y):
            return PathResult(False, 0, 0.0, ())
        total = self._width * self._height
        start_idx = start.y * self._width + start.x
        goal_idx = goal.y * self._width + goal.x

        g_score = [float("inf")] * total
        came_from = [-1] * total
        closed = [False] * total
        open_heap: List[Tuple[float, int]] = []

        g_score[start_idx] = 0.0
        heapq.heappush(open_heap, (self.octile_heuristic(start, goal), start_idx))

        dirs = ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1))
        expanded = 0

        while open_heap:
            _, cur = heapq.heappop(open_heap)
            if closed[cur]:
                continue
            closed[cur] = True
            expanded += 1

            if cur == goal_idx:
                rev: List[GridPoint] = []
                node = goal_idx
                while node >= 0:
                    rev.append(GridPoint(node % self._width, node // self._width))
                    if node == start_idx:
                        break
                    node = came_from[node]
                rev.reverse()
                return PathResult(True, expanded, g_score[goal_idx], tuple(rev))

            cx = cur % self._width
            cy = cur // self._width
            for dx, dy in dirs:
                nx, ny = cx + dx, cy + dy
                if not self.is_walkable(nx, ny):
                    continue
                if dx != 0 and dy != 0:
                    if not self.is_walkable(cx + dx, cy) or not self.is_walkable(cx, cy + dy):
                        continue
                n_idx = ny * self._width + nx
                if closed[n_idx]:
                    continue
                step = SQRT2 if (dx != 0 and dy != 0) else 1.0
                tentative = g_score[cur] + step
                if tentative < g_score[n_idx]:
                    came_from[n_idx] = cur
                    g_score[n_idx] = tentative
                    f_val = tentative + self.octile_heuristic(GridPoint(nx, ny), goal)
                    heapq.heappush(open_heap, (f_val, n_idx))

        return PathResult(False, expanded, 0.0, ())

    @staticmethod
    def normalize_deg(deg: float) -> float:
        r = math.fmod(deg, 360.0)
        return r + 360.0 if r < 0.0 else r

    @staticmethod
    def heading_sector(deg: float) -> int:
        return int(math.floor((NavGridPlanner.normalize_deg(deg) + 22.5) / SECTOR_STEP_DEG)) % 8

    @staticmethod
    def step_cedella_joystick(
        current_heading_deg: float,
        rotate_dir: int,
        forward_input: float,
        speed_ft_s: float,
        dt_sec: float,
    ) -> SteeringState:
        prev = NavGridPlanner.normalize_deg(current_heading_deg)
        prev_sec = NavGridPlanner.heading_sector(prev)
        sign = 1 if rotate_dir > 0 else (-1 if rotate_dir < 0 else 0)
        nxt = NavGridPlanner.normalize_deg(prev + sign * CEDELLA_DEG_PER_SEC * max(0.0, dt_sec))
        nxt_sec = NavGridPlanner.heading_sector(nxt)
        rad = math.radians(nxt)
        fwd = max(-1.0, min(1.0, forward_input))
        return SteeringState(nxt, nxt_sec, nxt_sec != prev_sec, math.sin(rad) * fwd * speed_ft_s, -math.cos(rad) * fwd * speed_ft_s)

    @staticmethod
    def step_discrete_arrow(current_heading_deg: float, turn_steps: int, step_units: float) -> SteeringState:
        prev_sec = NavGridPlanner.heading_sector(current_heading_deg)
        snapped = NavGridPlanner.normalize_deg((prev_sec + turn_steps) * SECTOR_STEP_DEG)
        nxt_sec = NavGridPlanner.heading_sector(snapped)
        rad = math.radians(snapped)
        return SteeringState(snapped, nxt_sec, nxt_sec != prev_sec, math.sin(rad) * step_units, -math.cos(rad) * step_units)

    @staticmethod
    def verify_tea_room_clearance(
        tables: Sequence[ObstacleCircle],
        doorway_threshold_ft: float,
        corridor_y: float = 200.0,
    ) -> bool:
        if doorway_threshold_ft < 30.0 or doorway_threshold_ft > 40.0:
            return False
        return all(abs(t.center_y - corridor_y) >= t.radius_ft + 4.0 for t in tables)

    @staticmethod
    def point_on_sky_ramp(rel_x_ft: float, ramp_width_ft: float) -> bool:
        return abs(ramp_width_ft - SKY_RAMP_WIDTH_FT) <= 1e-6 and abs(rel_x_ft) <= 0.5 * ramp_width_ft
