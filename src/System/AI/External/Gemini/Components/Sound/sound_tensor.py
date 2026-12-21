# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from typing import Sequence


def spectral_energy_norm(amplitudes: Sequence[float]) -> float:
    return round(math.sqrt(sum(a * a for a in amplitudes)), 4)
