# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def building_block_density_norm(blocks_placed: int, sector_width: float, sector_length: float) -> float:
    area_ratio = max(1.0, sector_width * sector_length) / 100000.0
    vec = (blocks_placed / area_ratio, sector_width / 2000.0, sector_length / 2000.0)
    return round(math.sqrt(sum(v * v for v in vec)), 4)
