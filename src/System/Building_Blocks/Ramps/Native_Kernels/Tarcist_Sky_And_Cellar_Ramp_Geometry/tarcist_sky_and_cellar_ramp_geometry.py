# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_RMP_SKY_WIDTH_FT: float = 19.5
PRA_BB_RMP_SKY_DEPTH_FT: float = 60.0
PRA_BB_RMP_CELLAR_DEPTH_FT: float = 50.0


@dataclass(frozen=True)
class PraBbRmpState:
    slope_deg: float
    grade_ratio: float
    within_19_5ft_lane: bool


def pra_bb_rmp_eval(pos_x_ft: float, rise_ft: float, run_ft: float) -> PraBbRmpState:
    r = (1.0) if (run_ft < 1.0) else (run_ft)
    grade_ratio = rise_ft / r
    slope_deg = math.atan(grade_ratio) * (180.0 / 3.14159265358979323846)
    x_min = 20.0 - PRA_BB_RMP_SKY_WIDTH_FT
    within_19_5ft_lane = (pos_x_ft >= x_min) and (pos_x_ft <= 20.0)
    return PraBbRmpState(slope_deg=slope_deg, grade_ratio=grade_ratio, within_19_5ft_lane=within_19_5ft_lane)


def pra_bb_rmp_verify_invariants() -> bool:
    p = pra_bb_rmp_eval(10.0, 12.0, 60.0)
    return p.within_19_5ft_lane and abs(PRA_BB_RMP_SKY_WIDTH_FT - 19.5) < 1e-9 and abs(p.grade_ratio - 0.2) < 1e-6
