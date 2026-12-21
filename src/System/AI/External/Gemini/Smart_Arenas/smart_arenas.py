# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from dataclasses import dataclass


@dataclass(frozen=True)
class SectorComplexityMetrics:
    width_feet: float
    length_feet: float
    wall_count: int
    doorway_count: int

    def complexity_norm(self) -> float:
        terms = (
            self.width_feet / 2000.0,
            self.length_feet / 2000.0,
            self.wall_count / 8.0,
            self.doorway_count / 4.0,
        )
        return round(math.sqrt(sum(t * t for t in terms)), 4)
