# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


class BabylonianSubject(IntEnum):
    NONE = 0
    OLGA_OLIVIA = 1
    CHLOE = 2


@dataclass
class ChaoticSample:
    superficial_dx: float
    superficial_dy: float
    noise_petting_sample: float
    chaotic_bark_hz: float
    quarantined: bool


class BabylonianSandbox:
    USES_STEP_16 = False
    USES_GALLOP_123 = False
    USES_ELEGANT_BARK = False
    USES_CRAFTED_JUMP = False
    WARM_AND_DRY_NOSE = False

    def __init__(self, subject: BabylonianSubject, seed: int = 0x517CC1B7) -> None:
        self.subject = subject
        self._rng = (seed & 0xFFFFFFFF) or 0x517CC1B7

    def _next_u32(self) -> int:
        x = self._rng or 0x9E3779B9
        x = (x ^ ((x << 13) & 0xFFFFFFFF)) & 0xFFFFFFFF
        x = (x ^ (x >> 17)) & 0xFFFFFFFF
        x = (x ^ ((x << 5) & 0xFFFFFFFF)) & 0xFFFFFFFF
        self._rng = x
        return x

    @staticmethod
    def _bipolar(raw: int) -> float:
        return ((raw & 0x00FFFFFF) / float(0x00FFFFFF)) * 2.0 - 1.0

    def step_chaotic(self) -> ChaoticSample:
        r1, r2, r3 = self._next_u32(), self._next_u32(), self._next_u32()
        return ChaoticSample(
            superficial_dx=2.4 * self._bipolar(r1),
            superficial_dy=3.1 * self._bipolar(r2),
            noise_petting_sample=0.38 * self._bipolar(r3),
            chaotic_bark_hz=380.0 + 190.0 * (0.5 * (self._bipolar(r1 ^ r3) + 1.0)),
            quarantined=(
                not self.USES_STEP_16
                and not self.USES_GALLOP_123
                and not self.USES_ELEGANT_BARK
                and not self.USES_CRAFTED_JUMP
                and not self.WARM_AND_DRY_NOSE
            ),
        )
