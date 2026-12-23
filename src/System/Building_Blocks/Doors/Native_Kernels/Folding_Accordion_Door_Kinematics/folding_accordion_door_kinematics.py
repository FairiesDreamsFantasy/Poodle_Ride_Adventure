# SPDX-License-Identifier: GPL-3.0-or-later
from dataclasses import dataclass

PRA_BB_DOR_PANEL_COUNT: float = 6.0
PRA_BB_DOR_PANEL_THICK: float = 0.18
PRA_BB_DOR_MAX_STACK_FT: float = 1.8


@dataclass(frozen=True)
class PraBbDorFldState:
    stack_thickness_ft: float
    clear_walk_ft: float
    accordion_clear_ok: bool


def pra_bb_dor_fld_eval(total_span_ft: float, fold_fraction_01: float, panel_count: float) -> PraBbDorFldState:
    n = max(2.0, panel_count)
    ff = max(0.0, min(1.0, fold_fraction_01))
    stack_thickness_ft = n * PRA_BB_DOR_PANEL_THICK * ff + 0.1
    clear_walk_ft = (max(3.0, total_span_ft) - stack_thickness_ft) * ff
    accordion_clear_ok = (stack_thickness_ft <= PRA_BB_DOR_MAX_STACK_FT) and (clear_walk_ft >= 2.0 or ff < 0.25)
    return PraBbDorFldState(stack_thickness_ft=stack_thickness_ft, clear_walk_ft=clear_walk_ft, accordion_clear_ok=accordion_clear_ok)


def pra_bb_dor_fld_verify_invariants() -> bool:
    p = pra_bb_dor_fld_eval(12.0, 1.0, 6.0)
    return p.accordion_clear_ok and p.clear_walk_ft > 9.0
