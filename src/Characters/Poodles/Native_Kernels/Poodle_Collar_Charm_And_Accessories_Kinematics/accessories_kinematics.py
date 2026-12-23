# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

GRAVITY_MPS2: float = 9.80665
DIAMOND_ASPECT: float = 1.6250
MAX_CLASP_LOAD_N: float = 280.0


class CharmGeometry(IntEnum):
    ROUND_TAG = 0
    HORIZONTAL_DIAMOND = 1
    HEART_MEDALLION = 2
    MARIGOLD_CREST = 3


@dataclass
class CharmState:
    geometry: CharmGeometry
    pivot_length_m: float = 0.045
    mass_kg: float = 0.025
    angle_rad: float = 0.0
    omega_rad_s: float = 0.0
    clasp_tension_n: float = 0.0
    clasp_safe: bool = True

    def _alpha(self, th: float, om: float, ax: float, ay: float, wind: float) -> float:
        L = max(0.02, min(0.25, self.pivot_length_m))
        m = max(0.005, min(0.50, self.mass_kg))
        cd = 1.12 if self.geometry == CharmGeometry.HORIZONTAL_DIAMOND else 1.05
        g_eff = max(1.0, GRAVITY_MPS2 + ay)
        rel_v = L * om - wind * math.cos(th)
        aero = (0.5 * 1.225 * cd * 0.00038 * rel_v * abs(rel_v)) / (m * L)
        return -(g_eff / L) * math.sin(th) - (ax / L) * math.cos(th) - aero - 4.2 * om

    def step_rk4(self, dt_sec: float, ax: float, ay: float, wind: float, grip_n: float) -> float:
        dt = max(1e-6, min(0.05, dt_sec))
        th, om = self.angle_rad, self.omega_rad_s
        k1t, k1o = om, self._alpha(th, om, ax, ay, wind)
        k2t = om + 0.5 * dt * k1o
        k2o = self._alpha(th + 0.5 * dt * k1t, k2t, ax, ay, wind)
        k3t = om + 0.5 * dt * k2o
        k3o = self._alpha(th + 0.5 * dt * k2t, k3t, ax, ay, wind)
        k4t = om + dt * k3o
        k4o = self._alpha(th + dt * k3t, k4t, ax, ay, wind)

        self.angle_rad = max(-1.35, min(1.35, th + (dt / 6.0) * (k1t + 2.0 * k2t + 2.0 * k3t + k4t)))
        self.omega_rad_s = om + (dt / 6.0) * (k1o + 2.0 * k2o + 2.0 * k3o + k4o)
        vsq = (self.pivot_length_m * self.omega_rad_s) ** 2
        self.clasp_tension_n = max(0.0, self.mass_kg * (GRAVITY_MPS2 * math.cos(self.angle_rad) + vsq / self.pivot_length_m)) + max(0.0, grip_n)
        self.clasp_safe = self.clasp_tension_n <= MAX_CLASP_LOAD_N
        return self.angle_rad
