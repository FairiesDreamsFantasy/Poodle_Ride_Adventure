# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_PYB_TOL: float = 1e-9
PRA_BB_PYB_COND_MAX: float = 1e6
PRA_BB_PYB_RELAX: float = 1.25


@dataclass(frozen=True)
class PraBbPybState:
    det_value: float
    frobenius_norm: float
    spd_invertible: bool


def pra_bb_pyb_eval(k11: float, k12: float, k22: float) -> PraBbPybState:
    det_value = (k11 * k22) - (k12 * k12)
    frobenius_norm = math.sqrt(k11 * k11 + 2.0 * k12 * k12 + k22 * k22)
    spd_invertible = (k11 > PRA_BB_PYB_TOL) and (det_value > PRA_BB_PYB_TOL)
    return PraBbPybState(det_value=det_value, frobenius_norm=frobenius_norm, spd_invertible=spd_invertible)


def pra_bb_pyb_verify_invariants() -> bool:
    p = pra_bb_pyb_eval(10.0, 2.0, 8.0)
    return p.spd_invertible and abs(p.det_value - 76.0) < 1e-6
