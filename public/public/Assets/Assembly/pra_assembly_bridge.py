# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations


def q16_to_float(q16_value: int) -> float:
    return float(q16_value) / 65536.0
