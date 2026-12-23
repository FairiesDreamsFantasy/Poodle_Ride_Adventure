# SPDX-License-Identifier: GPL-3.0-or-later
from dataclasses import dataclass

PRA_BB_CLG_JOIST_SPA_FT: float = 16.0
PRA_BB_CLG_MAX_ANCHOR_KG: float = 85.0
PRA_BB_CLG_DEF_LIMIT: float = 240.0


@dataclass(frozen=True)
class PraBbClgJstState:
    midspan_moment_knm: float
    anchor_safety_ratio: float
    joist_structurally_ok: bool


def pra_bb_clg_jst_eval(joist_span_ft: float, dead_load_kpa: float, chandelier_kg: float) -> PraBbClgJstState:
    L_m = max(2.0, joist_span_ft) * 0.3048
    w = max(0.1, dead_load_kpa)
    mass = max(0.0, chandelier_kg)
    midspan_moment_knm = (w * L_m * L_m) / 8.0 + (mass * 9.80665 * L_m) / 4000.0
    anchor_safety_ratio = PRA_BB_CLG_MAX_ANCHOR_KG / (mass + 1.0)
    joist_structurally_ok = (anchor_safety_ratio >= 1.2) and (midspan_moment_knm < 45.0)
    return PraBbClgJstState(midspan_moment_knm=midspan_moment_knm, anchor_safety_ratio=anchor_safety_ratio, joist_structurally_ok=joist_structurally_ok)


def pra_bb_clg_jst_verify_invariants() -> bool:
    p = pra_bb_clg_jst_eval(16.0, 1.5, 25.0)
    return p.joist_structurally_ok and p.anchor_safety_ratio > 2.5
