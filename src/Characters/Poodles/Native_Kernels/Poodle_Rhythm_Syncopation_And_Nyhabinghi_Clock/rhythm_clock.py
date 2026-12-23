# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math

GALLOP_A_MS = 400.0
GALLOP_AA_MS = 300.0
NYHABINGHI_SLOW_MS = 820.0
NYHABINGHI_VSLOW_MS = 1180.0


class GaitCadence(IntEnum):
    STOPPED = 0
    NYHABINGHI_VSLOW = 1
    NYHABINGHI_SLOW = 2
    GALLOP_A_400MS = 3
    GALLOP_AA_300MS = 4


@dataclass(frozen=True)
class RhythmTick:
    pulse_fired: bool
    beat_ordinal: int
    unit_index_16: int
    accent_gain: float
    period_ms: float


class NyhabinghiClock:
    def __init__(self, cadence: GaitCadence, is_crafted_poodle: bool) -> None:
        self.phase_01 = 0.0
        self.unit_index_16 = 0
        self.cycle_count = 0
        self.cadence = cadence
        self.is_crafted_poodle = is_crafted_poodle

    @staticmethod
    def period_ms(cadence: GaitCadence) -> float:
        if cadence == GaitCadence.NYHABINGHI_VSLOW:
            return NYHABINGHI_VSLOW_MS
        if cadence == GaitCadence.NYHABINGHI_SLOW:
            return NYHABINGHI_SLOW_MS
        if cadence == GaitCadence.GALLOP_A_400MS:
            return GALLOP_A_MS
        if cadence == GaitCadence.GALLOP_AA_300MS:
            return GALLOP_AA_MS
        return 0.0

    def advance(self, dt_ms: float) -> RhythmTick:
        if not self.is_crafted_poodle or dt_ms <= 0.0:
            return RhythmTick(False, 0, 0, 0.0, 0.0)
        period = self.period_ms(self.cadence)
        if period <= 0.0:
            return RhythmTick(False, 0, 0, 0.0, 0.0)
        prev_unit = int(math.floor(self.phase_01 * 16.0)) & 15
        nxt = self.phase_01 + min(period * 0.45, dt_ms) / period
        if nxt >= 1.0:
            self.cycle_count += 1
            nxt -= math.floor(nxt)
        self.phase_01 = nxt
        next_unit = int(math.floor(nxt * 16.0)) & 15
        self.unit_index_16 = next_unit
        if next_unit != prev_unit:
            if self.cadence in (GaitCadence.GALLOP_A_400MS, GaitCadence.GALLOP_AA_300MS):
                if next_unit == 0:
                    return RhythmTick(True, 1, next_unit, 1.00, period)
                if next_unit == 4:
                    return RhythmTick(True, 2, next_unit, 0.84, period)
                if next_unit == 9:
                    return RhythmTick(True, 3, next_unit, 0.92, period)
            else:
                if next_unit == 0:
                    return RhythmTick(True, 1, next_unit, 1.00, period)
                if next_unit == 3:
                    return RhythmTick(True, 2, next_unit, 0.72, period)
                if next_unit in (8, 12):
                    return RhythmTick(True, 3, next_unit, 0.80, period)
        return RhythmTick(False, 0, next_unit, 0.0, period)
