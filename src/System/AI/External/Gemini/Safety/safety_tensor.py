# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations


def safety_confidence_ratio(safe_hits: int, flagged_hits: int) -> float:
    total = max(1, safe_hits + flagged_hits)
    return round(max(0.0, (safe_hits - flagged_hits) / total), 4)
