# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from typing import Sequence


def trait_cosine(a: Sequence[float], b: Sequence[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    denom = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return round(dot / denom, 4) if denom > 1e-12 else 0.0
