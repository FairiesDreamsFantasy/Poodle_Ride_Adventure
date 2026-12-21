# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from typing import Sequence


def biome_diversity_norm(indices: Sequence[float]) -> float:
    return round(math.sqrt(sum(x * x for x in indices)), 4)
