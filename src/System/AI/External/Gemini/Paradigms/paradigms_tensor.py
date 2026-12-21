# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
from typing import Sequence


def min_max_normalize(values: Sequence[float]) -> list[float]:
    if not values:
        return []
    lo, hi = min(values), max(values)
    span = hi - lo
    return [0.0 if span <= 1e-12 else (v - lo) / span for v in values]
