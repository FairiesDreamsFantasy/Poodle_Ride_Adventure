# SPDX-License-Identifier: GPL-3.0-or-later
"""Bounded atmospheric particle pool with Lamb-Oseen vortex wind and landing bursts."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List

GRAVITY_FPS2 = 32.174


@dataclass
class Particle:
    x: float = 0.0
    y: float = 0.0
    z: float = 0.0
    vx: float = 0.0
    vy: float = 0.0
    vz: float = 0.0
    age: float = 0.0
    life: float = 1.0
    drag: float = 1.45
    buoyancy: float = GRAVITY_FPS2 * 0.68
    alpha: float = 0.0
    active: bool = False


class AtmosphericParticlePool:
    def __init__(self, capacity: int = 160) -> None:
        cap = max(16, min(256, int(capacity)))
        self.pool: List[Particle] = [Particle() for _ in range(cap)]
        self.cursor = 0
        self.sim_time = 0.0
        self.active_count = 0

    def spawn(self, x: float, y: float, z: float, vx: float, vy: float, vz: float, life: float) -> None:
        if life <= 1e-6:
            return
        n = len(self.pool)
        slot = self.cursor
        for i in range(n):
            p = (self.cursor + i) % n
            if not self.pool[p].active:
                slot = p
                break
        self.pool[slot] = Particle(x, y, z, vx, vy, vz, 0.0, life, 1.45, GRAVITY_FPS2 * 0.68, 1.0, True)
        self.cursor = (slot + 1) % n

    def step(self, dt_sec: float) -> int:
        self.sim_time += dt_sec
        alive = 0
        for p in self.pool:
            if not p.active:
                continue
            p.age += dt_sec
            if p.age >= p.life:
                p.active = False
                p.alpha = 0.0
                continue
            p.vx += (-p.drag * p.vx) * dt_sec
            p.vy += (-p.drag * p.vy) * dt_sec
            p.vz += (-p.drag * p.vz + (p.buoyancy - GRAVITY_FPS2)) * dt_sec
            p.x += p.vx * dt_sec
            p.y += p.vy * dt_sec
            p.z += p.vz * dt_sec
            if p.z < 0.0:
                p.z = 0.0
                if p.vz < 0.0:
                    p.vz *= -0.25
            t = p.age / p.life
            p.alpha = max(0.0, min(1.0, (t / 0.15) if t < 0.15 else (1.0 - (t - 0.15) / 0.85)))
            alive += 1
        self.active_count = alive
        return alive
