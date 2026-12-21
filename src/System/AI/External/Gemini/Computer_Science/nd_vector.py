# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations
import math
from dataclasses import dataclass
from typing import Sequence


@dataclass(frozen=True)
class NdVectorFloat64:
    values: tuple[float, ...]

    def dot(self, other: "NdVectorFloat64") -> float:
        n = min(len(self.values), len(other.values))
        return sum(self.values[i] * other.values[i] for i in range(n))

    def l2_norm(self) -> float:
        return math.sqrt(self.dot(self))

    def cosine_similarity(self, other: "NdVectorFloat64") -> float:
        denom = self.l2_norm() * other.l2_norm()
        if denom <= 1e-12:
            return 0.0
        return max(-1.0, min(1.0, self.dot(other) / denom))

    @classmethod
    def normalize_min_max(cls, seq: Sequence[float]) -> "NdVectorFloat64":
        if not seq:
            return cls(())
        lo = min(seq)
        hi = max(seq)
        span = hi - lo
        if span <= 1e-12:
            return cls(tuple(0.0 for _ in seq))
        return cls(tuple((v - lo) / span for v in seq))
