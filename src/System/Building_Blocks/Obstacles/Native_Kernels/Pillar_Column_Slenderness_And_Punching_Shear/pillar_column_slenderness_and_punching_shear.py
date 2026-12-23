# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_OBS_PI_SQ: float = 9.8696044
PRA_BB_OBS_PUNCH_LIMIT_MPA: float = 1.65
PRA_BB_OBS_MIN_CLEAR_FT: float = 12.0


@dataclass(frozen=True)
class PraBbObsPilState:
    euler_crit_kn: float
    slenderness_ratio: float
    column_safe: bool


def pra_bb_obs_pil_eval(col_height_ft: float, col_radius_ft: float, axial_load_kn: float) -> PraBbObsPilState:
    h = (2.0) if (col_height_ft < 2.0) else (col_height_ft)
    r = (0.2) if (col_radius_ft < 0.2) else (col_radius_ft)
    L_m = h * 0.3048
    r_m = r * 0.3048
    I_m4 = 0.25 * 3.14159265358979323846 * math.pow(r_m, 4.0)
    euler_crit_kn = (PRA_BB_OBS_PI_SQ * 2.5e7 * I_m4) / (L_m * L_m)
    slenderness_ratio = L_m / (0.5 * r_m)
    column_safe = (euler_crit_kn > axial_load_kn * 2.0) and (slenderness_ratio < 120.0)
    return PraBbObsPilState(euler_crit_kn=euler_crit_kn, slenderness_ratio=slenderness_ratio, column_safe=column_safe)


def pra_bb_obs_pil_verify_invariants() -> bool:
    p = pra_bb_obs_pil_eval(12.0, 1.0, 150.0)
    return p.column_safe and p.euler_crit_kn > 500.0
