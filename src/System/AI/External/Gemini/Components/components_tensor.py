# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from typing import Sequence


def component_health_norm(weights: Sequence[float]) -> float:
    return round(math.sqrt(sum(w * w for w in weights)), 4)
