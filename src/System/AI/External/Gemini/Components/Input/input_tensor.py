# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def heading_unit_norm(sin_theta: float, cos_theta: float) -> float:
    return round(math.hypot(sin_theta, cos_theta), 6)
