# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def aspect_cosine_similarity(width_feet: float, length_feet: float, ref_w: float = 1600.0, ref_l: float = 1200.0) -> float:
    dot = width_feet * ref_w + length_feet * ref_l
    denom = math.hypot(width_feet, length_feet) * math.hypot(ref_w, ref_l)
    return round(dot / denom, 4) if denom > 1e-12 else 0.0
