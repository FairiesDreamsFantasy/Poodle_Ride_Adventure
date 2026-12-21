# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math


def estimate_token_density(char_count: int, word_count: int) -> float:
    return round(math.hypot(char_count / 4.0, word_count * 1.3) / math.sqrt(2.0), 2)
