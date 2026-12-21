# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from typing import Sequence


def reward_l2_magnitude(values: Sequence[float]) -> float:
    return round(math.sqrt(sum(v * v for v in values)), 4)
