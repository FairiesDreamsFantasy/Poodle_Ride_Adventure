# SPDX-License-Identifier: GPL-3.0-or-later
"""Bilinear heightfield elevation, slope kinematics, and 19.5-ft Sky Ramp solver."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List

SKY_RAMP_WIDTH_FT = 19.5
MAX_CLIMBABLE_SLOPE_DEG = 38.0


@dataclass(frozen=True)
class TerrainSample:
    elevation_ft: float
    nx: float
    ny: float
    nz: float
    slope_deg: float
    climbable: bool


class Heightfield:
    def __init__(self, cols: int, rows: int, cell_size_ft: float = 8.0, origin_x: float = 0.0, origin_y: float = 0.0) -> None:
        self.cols = max(2, int(cols))
        self.rows = max(2, int(rows))
        self.cell_size_ft = max(1e-6, float(cell_size_ft))
        self.origin_x = float(origin_x)
        self.origin_y = float(origin_y)
        self.heights: List[float] = [0.0] * (self.cols * self.rows)

    def set_height(self, cx: int, cy: int, z_ft: float) -> None:
        if 0 <= cx < self.cols and 0 <= cy < self.rows:
            self.heights[cy * self.cols + cx] = float(z_ft)

    def get_height(self, cx: int, cy: int) -> float:
        x = max(0, min(self.cols - 1, cx))
        y = max(0, min(self.rows - 1, cy))
        return self.heights[y * self.cols + x]

    def sample(self, wx: float, wy: float) -> TerrainSample:
        gx = max(0.0, min(self.cols - 1, (wx - self.origin_x) / self.cell_size_ft))
        gy = max(0.0, min(self.rows - 1, (wy - self.origin_y) / self.cell_size_ft))
        x0, y0 = int(math.floor(gx)), int(math.floor(gy))
        x1, y1 = min(x0 + 1, self.cols - 1), min(y0 + 1, self.rows - 1)
        u, v = gx - x0, gy - y0
        z00, z10 = self.get_height(x0, y0), self.get_height(x1, y0)
        z01, z11 = self.get_height(x0, y1), self.get_height(x1, y1)
        elev = (z00 + (z10 - z00) * u) * (1.0 - v) + (z01 + (z11 - z01) * u) * v
        dz_dx = ((z10 - z00) * (1.0 - v) + (z11 - z01) * v) / self.cell_size_ft
        dz_dy = ((z01 - z00) * (1.0 - u) + (z11 - z10) * u) / self.cell_size_ft
        length = math.sqrt(dz_dx * dz_dx + dz_dy * dz_dy + 1.0)
        nx, ny, nz = -dz_dx / length, -dz_dy / length, 1.0 / length
        slope_deg = math.degrees(math.acos(max(-1.0, min(1.0, nz))))
        return TerrainSample(elev, nx, ny, nz, slope_deg, slope_deg <= MAX_CLIMBABLE_SLOPE_DEG)
