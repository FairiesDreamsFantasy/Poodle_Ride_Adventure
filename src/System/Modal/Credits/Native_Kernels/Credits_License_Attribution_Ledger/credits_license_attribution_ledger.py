# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_MOD_CRD_GPL: float = 3.0
PRA_MOD_CRD_CC: float = 4.0
PRA_MOD_CRD_SEC: float = 6.0


@dataclass(frozen=True)
class PraModCrdMetrics:
    primary_score: float
    damped_response: float
    normalized_margin: float
    signature_hash: int
    compliant: bool


def _fnv_step(h: int, v: int) -> int:
    h = ((h ^ (v & 0xFF)) * 16777619) & 0xFFFFFFFF
    h = ((h ^ ((v >> 8) & 0xFF)) * 16777619) & 0xFFFFFFFF
    return h


def pra_mod_crd_evaluate(alpha: float, beta: float, gamma: float) -> PraModCrdMetrics:
    a = abs(alpha) if math.isfinite(alpha) else 0.0
    b = abs(beta) if math.isfinite(beta) else 0.0
    g = abs(gamma) if math.isfinite(gamma) else 0.0
    denom = PRA_MOD_CRD_CC if PRA_MOD_CRD_CC > 1e-9 else 1.0
    primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_MOD_CRD_GPL) / denom
    damped = primary / (1.0 + math.exp(-0.15 * (g + 1.0)))
    margin = (a + b + PRA_MOD_CRD_SEC) / (abs(PRA_MOD_CRD_GPL) + abs(PRA_MOD_CRD_SEC) + 1.0)
    h = _fnv_step(2166136261, int(round(primary * 100.0)))
    h = _fnv_step(h, int(round(damped * 100.0)))
    return PraModCrdMetrics(
        primary_score=primary,
        damped_response=damped,
        normalized_margin=margin,
        signature_hash=h,
        compliant=math.isfinite(primary) and math.isfinite(damped) and primary >= 0.0,
    )


def pra_mod_crd_verify_invariants() -> bool:
    m = pra_mod_crd_evaluate(3.0, 4.0, 6.0)
    return m.compliant and m.signature_hash != 0
