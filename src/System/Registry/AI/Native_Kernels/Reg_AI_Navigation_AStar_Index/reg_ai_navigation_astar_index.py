# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_REG_AIN_SQRT2: float = 1.41421356
PRA_REG_AIN_DOOR: float = 30.0
PRA_REG_AIN_Y: float = 200.0


@dataclass(frozen=True)
class PraRegAiNavMetrics:
    primary_score: float
    damped_response: float
    normalized_margin: float
    signature_hash: int
    compliant: bool


def _fnv_step(h: int, v: int) -> int:
    h = ((h ^ (v & 0xFF)) * 16777619) & 0xFFFFFFFF
    h = ((h ^ ((v >> 8) & 0xFF)) * 16777619) & 0xFFFFFFFF
    return h


def pra_reg_ai_nav_evaluate(alpha: float, beta: float, gamma: float) -> PraRegAiNavMetrics:
    a = abs(alpha) if math.isfinite(alpha) else 0.0
    b = abs(beta) if math.isfinite(beta) else 0.0
    g = abs(gamma) if math.isfinite(gamma) else 0.0
    denom = PRA_REG_AIN_DOOR if PRA_REG_AIN_DOOR > 1e-9 else 1.0
    primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_REG_AIN_SQRT2) / denom
    damped = primary / (1.0 + math.exp(-0.15 * (g + 1.0)))
    margin = (a + b + PRA_REG_AIN_Y) / (abs(PRA_REG_AIN_SQRT2) + abs(PRA_REG_AIN_Y) + 1.0)
    h = _fnv_step(2166136261, int(round(primary * 100.0)))
    h = _fnv_step(h, int(round(damped * 100.0)))
    return PraRegAiNavMetrics(
        primary_score=primary,
        damped_response=damped,
        normalized_margin=margin,
        signature_hash=h,
        compliant=math.isfinite(primary) and math.isfinite(damped) and primary >= 0.0,
    )


def pra_reg_ai_nav_verify_invariants() -> bool:
    m = pra_reg_ai_nav_evaluate(1.414, 30.0, 200.0)
    return m.compliant and m.signature_hash != 0
