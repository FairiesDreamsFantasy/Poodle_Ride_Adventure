# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations


def quota_pressure_ratio(used_calls: int, max_calls: int) -> float:
    return round(max(0.0, used_calls) / float(max(1, max_calls)), 4)
