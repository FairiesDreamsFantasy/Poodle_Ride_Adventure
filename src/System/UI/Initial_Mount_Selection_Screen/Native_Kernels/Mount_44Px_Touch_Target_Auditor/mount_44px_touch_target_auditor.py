# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_UI_MNT44_MIN: float = 44.0
PRA_UI_MNT44_BP: float = 1024.0
PRA_UI_MNT44_COLS: float = 2.0


@dataclass(frozen=True)
class PraUiMnt44Metrics:
    primary_score: float
    damped_response: float
    normalized_margin: float
    signature_hash: int
    compliant: bool


def _fnv_step(h: int, v: int) -> int:
    h = ((h ^ (v & 0xFF)) * 16777619) & 0xFFFFFFFF
    h = ((h ^ ((v >> 8) & 0xFF)) * 16777619) & 0xFFFFFFFF
    return h


def pra_ui_mnt_44_evaluate(alpha: float, beta: float, gamma: float) -> PraUiMnt44Metrics:
    a = abs(alpha) if math.isfinite(alpha) else 0.0
    b = abs(beta) if math.isfinite(beta) else 0.0
    g = abs(gamma) if math.isfinite(gamma) else 0.0
    denom = PRA_UI_MNT44_BP if PRA_UI_MNT44_BP > 1e-9 else 1.0
    primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_UI_MNT44_MIN) / denom
    damped = primary / (1.0 + math.exp(-0.15 * (g + 1.0)))
    margin = (a + b + PRA_UI_MNT44_COLS) / (abs(PRA_UI_MNT44_MIN) + abs(PRA_UI_MNT44_COLS) + 1.0)
    h = _fnv_step(2166136261, int(round(primary * 100.0)))
    h = _fnv_step(h, int(round(damped * 100.0)))
    return PraUiMnt44Metrics(
        primary_score=primary,
        damped_response=damped,
        normalized_margin=margin,
        signature_hash=h,
        compliant=math.isfinite(primary) and math.isfinite(damped) and primary >= 0.0,
    )


def pra_ui_mnt_44_verify_invariants() -> bool:
    m = pra_ui_mnt_44_evaluate(48.0, 390.0, 2.0)
    return m.compliant and m.signature_hash != 0
