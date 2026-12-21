# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations


def compression_ratio(raw_len: int, compressed_len: int) -> float:
    return round(float(compressed_len) / float(max(1, raw_len)), 4)
