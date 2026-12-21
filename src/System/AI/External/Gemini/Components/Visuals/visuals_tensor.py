# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def color_contrast_ratio(rgb_a: tuple[int, int, int], rgb_b: tuple[int, int, int]) -> float:
    dist = math.sqrt(sum((a - b) ** 2 for a, b in zip(rgb_a, rgb_b)))
    return round(dist / 441.673, 4)
