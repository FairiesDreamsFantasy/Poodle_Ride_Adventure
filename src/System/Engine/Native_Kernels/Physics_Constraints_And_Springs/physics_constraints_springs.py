# SPDX-License-Identifier: GPL-3.0-or-later
"""Analytical critically-damped springs, RK4 oscillator, Verlet chain, and Head Stability coupler."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List


@dataclass
class Spring1D:
    position: float = 0.0
    velocity: float = 0.0
    target: float = 0.0
    omega_rad_s: float = 12.0
    damping_ratio: float = 1.0

    def step_critical_exact(self, dt_sec: float) -> None:
        w = max(1e-6, self.omega_rad_s)
        x0 = self.position - self.target
        v0 = self.velocity
        e = math.exp(-w * dt_sec)
        c2 = v0 + w * x0
        xt = (x0 + c2 * dt_sec) * e
        vt = (c2 - w * (x0 + c2 * dt_sec)) * e
        self.position = self.target + xt
        self.velocity = vt

    def step_rk4(self, dt_sec: float) -> None:
        w = max(1e-6, self.omega_rad_s)
        z = max(0.0, self.damping_ratio)
        acc = lambda xr, vr: -2.0 * z * w * vr - (w * w) * xr
        x = self.position - self.target
        v = self.velocity
        k1x, k1v = v, acc(x, v)
        k2x = v + 0.5 * dt_sec * k1v
        k2v = acc(x + 0.5 * dt_sec * k1x, k2x)
        k3x = v + 0.5 * dt_sec * k2v
        k3v = acc(x + 0.5 * dt_sec * k2x, k3x)
        k4x = v + dt_sec * k3v
        k4v = acc(x + dt_sec * k3x, k4x)
        self.position = self.target + x + (dt_sec / 6.0) * (k1x + 2 * k2x + 2 * k3x + k4x)
        self.velocity = v + (dt_sec / 6.0) * (k1v + 2 * k2v + 2 * k3v + k4v)


@dataclass
class VerletNode:
    x: float
    y: float
    prev_x: float
    prev_y: float
    pinned: bool = False


class VerletLeadChain:
    def __init__(self, count: int, start_x: float, start_y: float, seg_len_ft: float, gravity_fps2: float = 32.174) -> None:
        self.segment_length_ft = seg_len_ft
        self.gravity_fps2 = gravity_fps2
        self.damping = 0.992
        self.nodes: List[VerletNode] = [
            VerletNode(start_x + i * seg_len_ft, start_y, start_x + i * seg_len_ft, start_y, pinned=(i == 0))
            for i in range(max(2, count))
        ]

    def step(self, anchor_x: float, anchor_y: float, dt_sec: float, iterations: int = 8) -> None:
        dt2 = dt_sec * dt_sec
        self.nodes[0].x = self.nodes[0].prev_x = anchor_x
        self.nodes[0].y = self.nodes[0].prev_y = anchor_y
        for n in self.nodes[1:]:
            if n.pinned:
                continue
            vx = (n.x - n.prev_x) * self.damping
            vy = (n.y - n.prev_y) * self.damping
            n.prev_x, n.prev_y = n.x, n.y
            n.x += vx
            n.y += vy - self.gravity_fps2 * dt2
        for _ in range(max(1, iterations)):
            for i in range(len(self.nodes) - 1):
                a, b = self.nodes[i], self.nodes[i + 1]
                dx, dy = b.x - a.x, b.y - a.y
                dist = math.hypot(dx, dy)
                if dist <= 1e-9:
                    continue
                diff = (dist - self.segment_length_ft) / dist
                if not a.pinned and not b.pinned:
                    a.x += 0.5 * dx * diff
                    a.y += 0.5 * dy * diff
                    b.x -= 0.5 * dx * diff
                    b.y -= 0.5 * dy * diff
                elif a.pinned and not b.pinned:
                    b.x -= dx * diff
                    b.y -= dy * diff
                elif not a.pinned and b.pinned:
                    a.x += dx * diff
                    a.y += dy * diff
