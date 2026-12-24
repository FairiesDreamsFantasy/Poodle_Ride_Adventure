# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_PWK_GUARD_MIN_FT: float = 3.5
PRA_BB_PWK_LIVE_LOAD_KPA: float = 4.8
PRA_BB_PWK_SAFE_FACTOR: float = 1.75


@dataclass(frozen=True)
class PraBbPwkState:
    root_moment_knm: float
    tip_deflection_mm: float
    walkway_safe: bool


def pra_bb_pwk_eval(cantilever_ft: float, slab_thick_ft: float, rider_load_kg: float) -> PraBbPwkState:
    L = max(1.0, cantilever_ft)
    t = max(0.2, slab_thick_ft)
    load_kn = (max(0.0, rider_load_kg) * 9.80665) / 1000.0
    L_m = L * 0.3048
    root_moment_knm = (load_kn * L_m) + 0.5 * PRA_BB_PWK_LIVE_LOAD_KPA * L_m * L_m
    I_m4 = math.pow(t * 0.3048, 3.0) / 12.0
    tip_deflection_mm = ((load_kn * math.pow(L_m, 3.0)) / (3.0 * 2.5e7 * I_m4)) * 1000.0
    walkway_safe = (tip_deflection_mm < 15.0) and (L <= 24.0)
    return PraBbPwkState(root_moment_knm=root_moment_knm, tip_deflection_mm=tip_deflection_mm, walkway_safe=walkway_safe)


def pra_bb_pwk_verify_invariants() -> bool:
    p = pra_bb_pwk_eval(6.0, 0.8, 120.0)
    return p.walkway_safe and p.root_moment_knm > 5.0
