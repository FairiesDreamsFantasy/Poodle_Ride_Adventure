# SPDX-License-Identifier: GPL-3.0-or-later
"""Weighted A*, Supercover Bresenham LOS, path smoothing, and Reynolds steering."""

from __future__ import annotations

import heapq
import math
from dataclasses import dataclass
from typing import List, Optional, Tuple

CELL_WALKABLE = 0
CELL_BLOCKED = 1
CELL_SLOW_MUD = 2
CELL_DOORWAY = 3

SQRT2 = math.sqrt(2.0)


@dataclass
class SteeringAgent:
    x: float
    y: float
    vx: float = 0.0
    vy: float = 0.0
    max_speed_fps: float = 14.0
    max_force_fps2: float = 28.0
    mass: float = 1.0
    arrival_radius_ft: float = 12.0
    stop_radius_ft: float = 0.5

    def steer_arrive(self, tx: float, ty: float) -> Tuple[float, float, bool]:
        dx = tx - self.x
        dy = ty - self.y
        dist = math.hypot(dx, dy)
        inv_m = 1.0 / self.mass if self.mass > 1e-9 else 1.0
        if dist <= self.stop_radius_ft or dist <= 1e-9:
            fx, fy = -self.vx, -self.vy
            mag = math.hypot(fx, fy)
            if mag > self.max_force_fps2 and mag > 1e-9:
                s = self.max_force_fps2 / mag
                fx *= s
                fy *= s
            return fx * inv_m, fy * inv_m, True

        speed = self.max_speed_fps
        if self.arrival_radius_ft > self.stop_radius_ft and dist < self.arrival_radius_ft:
            speed *= (dist - self.stop_radius_ft) / (self.arrival_radius_ft - self.stop_radius_ft)
        fx = (dx / dist) * speed - self.vx
        fy = (dy / dist) * speed - self.vy
        mag = math.hypot(fx, fy)
        if mag > self.max_force_fps2 and mag > 1e-9:
            s = self.max_force_fps2 / mag
            fx *= s
            fy *= s
        return fx * inv_m, fy * inv_m, False

    def integrate(self, ax: float, ay: float, dt: float) -> None:
        self.vx += ax * dt
        self.vy += ay * dt
        speed = math.hypot(self.vx, self.vy)
        if speed > self.max_speed_fps and speed > 1e-9:
            s = self.max_speed_fps / speed
            self.vx *= s
            self.vy *= s
        self.x += self.vx * dt
        self.y += self.vy * dt


class NavigationGrid2D:
    """Deterministic 8-directional navigation mesh with zero corner cutting."""

    def __init__(self, width: int, height: int, cell_size_ft: float = 4.0) -> None:
        self.width = max(1, int(width))
        self.height = max(1, int(height))
        self.cell_size_ft = max(1e-6, float(cell_size_ft))
        self.cells = bytearray(self.width * self.height)

    def in_bounds(self, x: int, y: int) -> bool:
        return 0 <= x < self.width and 0 <= y < self.height

    def set_cell(self, x: int, y: int, flag: int) -> None:
        if self.in_bounds(x, y):
            self.cells[y * self.width + x] = flag & 0xFF

    def get_cell(self, x: int, y: int) -> int:
        if not self.in_bounds(x, y):
            return CELL_BLOCKED
        return self.cells[y * self.width + x]

    @staticmethod
    def octile_heuristic(a: Tuple[int, int], b: Tuple[int, int]) -> float:
        dx = abs(b[0] - a[0])
        dy = abs(b[1] - a[1])
        mn = min(dx, dy)
        mx = max(dx, dy)
        return float(mx - mn) + SQRT2 * float(mn)

    def has_line_of_sight(self, a: Tuple[int, int], b: Tuple[int, int]) -> bool:
        if self.get_cell(*a) == CELL_BLOCKED or self.get_cell(*b) == CELL_BLOCKED:
            return False
        dx = b[0] - a[0]
        dy = b[1] - a[1]
        sx = 1 if dx >= 0 else -1
        sy = 1 if dy >= 0 else -1
        adx = abs(dx)
        ady = abs(dy)
        x, y = a

        if adx >= ady:
            err = prev_err = adx
            ddx, ddy = adx * 2, ady * 2
            for _ in range(adx):
                x += sx
                err += ddy
                if err > ddx:
                    y += sy
                    err -= ddx
                    if err + prev_err < ddx:
                        if self.get_cell(x, y - sy) == CELL_BLOCKED:
                            return False
                    elif err + prev_err > ddx:
                        if self.get_cell(x - sx, y) == CELL_BLOCKED:
                            return False
                    else:
                        if self.get_cell(x, y - sy) == CELL_BLOCKED or self.get_cell(x - sx, y) == CELL_BLOCKED:
                            return False
                if self.get_cell(x, y) == CELL_BLOCKED:
                    return False
                prev_err = err
        else:
            err = prev_err = ady
            ddx, ddy = adx * 2, ady * 2
            for _ in range(ady):
                y += sy
                err += ddx
                if err > ddy:
                    x += sx
                    err -= ddy
                    if err + prev_err < ddy:
                        if self.get_cell(x - sx, y) == CELL_BLOCKED:
                            return False
                    elif err + prev_err > ddy:
                        if self.get_cell(x, y - sy) == CELL_BLOCKED:
                            return False
                    else:
                        if self.get_cell(x - sx, y) == CELL_BLOCKED or self.get_cell(x, y - sy) == CELL_BLOCKED:
                            return False
                if self.get_cell(x, y) == CELL_BLOCKED:
                    return False
                prev_err = err
        return True

    def find_path(
        self,
        start: Tuple[int, int],
        goal: Tuple[int, int],
        weight: float = 1.0,
        smooth: bool = True,
    ) -> Optional[List[Tuple[int, int]]]:
        if self.get_cell(*start) == CELL_BLOCKED or self.get_cell(*goal) == CELL_BLOCKED:
            return None
        total = self.width * self.height
        g_score = [math.inf] * total
        came_from = [-1] * total
        closed = [False] * total

        s_idx = start[1] * self.width + start[0]
        g_idx = goal[1] * self.width + goal[0]
        g_score[s_idx] = 0.0

        pq: List[Tuple[float, float, int]] = [
            (weight * self.octile_heuristic(start, goal), 0.0, s_idx)
        ]
        dirs = (
            (1, 0, 1.0), (-1, 0, 1.0), (0, 1, 1.0), (0, -1, 1.0),
            (1, 1, SQRT2), (1, -1, SQRT2), (-1, 1, SQRT2), (-1, -1, SQRT2),
        )

        while pq:
            _, _, cur = heapq.heappop(pq)
            if closed[cur]:
                continue
            closed[cur] = True
            if cur == g_idx:
                break
            cx, cy = cur % self.width, cur // self.width
            for i, (dx, dy, dc) in enumerate(dirs):
                nx, ny = cx + dx, cy + dy
                flag = self.get_cell(nx, ny)
                if flag == CELL_BLOCKED:
                    continue
                if i >= 4 and (
                    self.get_cell(cx + dx, cy) == CELL_BLOCKED
                    or self.get_cell(cx, cy + dy) == CELL_BLOCKED
                ):
                    continue
                nidx = ny * self.width + nx
                if closed[nidx]:
                    continue
                mult = 1.85 if flag == CELL_SLOW_MUD else (0.95 if flag == CELL_DOORWAY else 1.0)
                tg = g_score[cur] + dc * mult
                if tg + 1e-9 < g_score[nidx]:
                    came_from[nidx] = cur
                    g_score[nidx] = tg
                    f = tg + weight * self.octile_heuristic((nx, ny), goal)
                    heapq.heappush(pq, (f, -tg, nidx))

        if not math.isfinite(g_score[g_idx]):
            return None
        raw: List[Tuple[int, int]] = []
        cur = g_idx
        while cur != -1:
            raw.append((cur % self.width, cur // self.width))
            if cur == s_idx:
                break
            cur = came_from[cur]
        raw.reverse()
        if not smooth or len(raw) <= 2:
            return raw

        out = [raw[0]]
        anchor = 0
        while anchor < len(raw) - 1:
            nxt = anchor + 1
            for probe in range(len(raw) - 1, anchor + 1, -1):
                if self.has_line_of_sight(raw[anchor], raw[probe]):
                    nxt = probe
                    break
            out.append(raw[nxt])
            anchor = nxt
        return out
