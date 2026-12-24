# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

GAIT_STEP_DIVISIONS: int = 16
GALLOP_STD_A_MS: float = 400.0
GALLOP_STD_AA_MS: float = 300.0
NYHABINGHI_SLOW_MS: float = 820.0
NYHABINGHI_VERY_SLOW_MS: float = 1180.0


class GaitStandard(IntEnum):
    STANDARD_A = 1
    STANDARD_AA = 2


class GaitRegime(IntEnum):
    STAND = 0
    NYHABINGHI_VERY_SLOW = 1
    NYHABINGHI_SLOW = 2
    GALLOP_123 = 3


@dataclass
class QuadrupedFrame:
    master_phase_norm: float
    step_unit_16: int
    beat_123: int
    poodle_y_offset: float
    head_y_offset: float
    zmp_margin_cm: float


def nyhabinghi_groove(phase_norm: float, very_slow: bool) -> float:
    p = phase_norm % 1.0
    w = 0.085 if very_slow else 0.065
    inv2 = 1.0 / (2.0 * w * w)
    a1 = math.exp(-(p * p) * inv2)
    a2 = 0.72 * math.exp(-((p - 0.3125) ** 2) * inv2)
    a3 = 0.90 * math.exp(-((p - 0.6250) ** 2) * inv2)
    return min(1.0, a1 + a2 + a3)


class QuadrupedGaitSolver:
    def __init__(self, std_mode: GaitStandard = GaitStandard.STANDARD_A, mass_kg: float = 14.5) -> None:
        self.std_mode = std_mode
        self.mass_kg = max(2.0, mass_kg)
        self.phase_norm = 0.0

    def advance(self, regime: GaitRegime, dt_ms: float) -> QuadrupedFrame:
        if regime == GaitRegime.NYHABINGHI_VERY_SLOW:
            period = NYHABINGHI_VERY_SLOW_MS
        elif regime == GaitRegime.NYHABINGHI_SLOW:
            period = NYHABINGHI_SLOW_MS
        elif regime == GaitRegime.GALLOP_123:
            period = GALLOP_STD_AA_MS if self.std_mode == GaitStandard.STANDARD_AA else GALLOP_STD_A_MS
        else:
            period = 1600.0

        self.phase_norm = (self.phase_norm + max(0.0, dt_ms) / period) % 1.0
        p = self.phase_norm
        unit16 = int(math.floor(p * GAIT_STEP_DIVISIONS)) & 15
        beat = 3 if p >= (2.0 / 3.0) else (2 if p >= (1.0 / 3.0) else 1)

        if regime == GaitRegime.GALLOP_123:
            y = 3.20 * (0.68 * math.sin(2.0 * math.pi * p) + 0.32 * math.sin(6.0 * math.pi * p - 0.22))
            margin = 8.3
        elif regime == GaitRegime.NYHABINGHI_SLOW:
            y = 1.75 * nyhabinghi_groove(p, False)
            margin = 14.2
        elif regime == GaitRegime.NYHABINGHI_VERY_SLOW:
            y = 1.15 * nyhabinghi_groove(p, True)
            margin = 15.8
        else:
            y = 0.40 * math.sin(2.0 * math.pi * p)
            margin = 19.7

        return QuadrupedFrame(p, unit16, beat, y, y, margin)
