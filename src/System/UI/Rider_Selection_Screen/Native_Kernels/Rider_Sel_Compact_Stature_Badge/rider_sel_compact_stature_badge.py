# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_UI_RSC_SCALE: float = 0.75
PRA_UI_RSC_CNT: float = 3.0
PRA_UI_RSC_OK: float = 1.0


@dataclass(frozen=True)
class PraUiRsCmpMetrics:
    primary_score: float
    damped_response: float
    normalized_margin: float
    signature_hash: int
    compliant: bool


def _fnv_step(h: int, v: int) -> int:
    h = ((h ^ (v & 0xFF)) * 16777619) & 0xFFFFFFFF
    h = ((h ^ ((v >> 8) & 0xFF)) * 16777619) & 0xFFFFFFFF
    return h


def pra_ui_rs_cmp_evaluate(alpha: float, beta: float, gamma: float) -> PraUiRsCmpMetrics:
    a = abs(alpha) if math.isfinite(alpha) else 0.0
    b = abs(beta) if math.isfinite(beta) else 0.0
    g = abs(gamma) if math.isfinite(gamma) else 0.0
    denom = PRA_UI_RSC_CNT if PRA_UI_RSC_CNT > 1e-9 else 1.0
    primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_UI_RSC_SCALE) / denom
    damped = primary / (1.0 + math.exp(-0.15 * (g + 1.0)))
    margin = (a + b + PRA_UI_RSC_OK) / (abs(PRA_UI_RSC_SCALE) + abs(PRA_UI_RSC_OK) + 1.0)
    h = _fnv_step(2166136261, int(round(primary * 100.0)))
    h = _fnv_step(h, int(round(damped * 100.0)))
    return PraUiRsCmpMetrics(
        primary_score=primary,
        damped_response=damped,
        normalized_margin=margin,
        signature_hash=h,
        compliant=math.isfinite(primary) and math.isfinite(damped) and primary >= 0.0,
    )


def pra_ui_rs_cmp_verify_invariants() -> bool:
    m = pra_ui_rs_cmp_evaluate(0.75, 3.0, 1.0)
    return m.compliant and m.signature_hash != 0
