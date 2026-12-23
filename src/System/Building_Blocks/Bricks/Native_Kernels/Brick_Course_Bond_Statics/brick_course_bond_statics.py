# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_BRK_LEN_FT: float = 0.50
PRA_BB_BRK_H_FT: float = 0.20
PRA_BB_BRK_LAP_RATIO: float = 0.50


@dataclass(frozen=True)
class PraBbBrkState:
    brick_count_est: float
    bond_interlock_idx: float
    course_aligned: bool


def pra_bb_brk_eval(wall_span_ft: float, wall_height_ft: float, mortar_thickness_ft: float) -> PraBbBrkState:
    span = (0.5) if (wall_span_ft < 0.5) else (wall_span_ft)
    h = (0.2) if (wall_height_ft < 0.2) else (wall_height_ft)
    mort = (0.01) if (mortar_thickness_ft < 0.01) else (mortar_thickness_ft)
    unit_w = PRA_BB_BRK_LEN_FT + mort
    unit_h = PRA_BB_BRK_H_FT + mort
    cols = math.ceil(span / unit_w)
    rows = math.ceil(h / unit_h)
    brick_count_est = cols * rows
    bond_interlock_idx = PRA_BB_BRK_LAP_RATIO * (1.0 - mort / (unit_h + 0.1))
    course_aligned = (brick_count_est >= 1.0) and (bond_interlock_idx > 0.30)
    return PraBbBrkState(brick_count_est=brick_count_est, bond_interlock_idx=bond_interlock_idx, course_aligned=course_aligned)


def pra_bb_brk_verify_invariants() -> bool:
    p = pra_bb_brk_eval(20.0, 10.0, 0.025)
    return p.course_aligned and p.brick_count_est >= 1500.0
