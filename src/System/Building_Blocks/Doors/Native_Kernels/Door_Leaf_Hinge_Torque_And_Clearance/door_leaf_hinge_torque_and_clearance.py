# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_DOR_TEAROOM_MIN_FT: float = 30.0
PRA_BB_DOR_TEAROOM_MAX_FT: float = 40.0
PRA_BB_DOR_SPRING_K: float = 18.5


@dataclass(frozen=True)
class PraBbDorHngState:
    hinge_torque_nm: float
    clear_opening_ft: float
    swing_clearance_ok: bool


def pra_bb_dor_hng_eval(leaf_width_ft: float, open_angle_deg: float, closer_damping: float) -> PraBbDorHngState:
    w = max(2.0, leaf_width_ft)
    ang_rad = max(0.0, min(180.0, open_angle_deg)) * (math.pi / 180.0)
    hinge_torque_nm = PRA_BB_DOR_SPRING_K * ang_rad + (closer_damping * 2.5)
    clear_opening_ft = w * math.sin(min(ang_rad, math.pi * 0.5))
    swing_clearance_ok = (clear_opening_ft >= 2.8) and (hinge_torque_nm < 120.0)
    return PraBbDorHngState(hinge_torque_nm=hinge_torque_nm, clear_opening_ft=clear_opening_ft, swing_clearance_ok=swing_clearance_ok)


def pra_bb_dor_hng_verify_invariants() -> bool:
    p = pra_bb_dor_hng_eval(32.0, 90.0, 1.2)
    return p.swing_clearance_ok and abs(p.clear_opening_ft - 32.0) < 1e-4
