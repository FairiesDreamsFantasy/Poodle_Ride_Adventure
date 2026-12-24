# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_DOR_GLASS_PANE_W: float = 1.8
PRA_BB_DOR_SYNC_TOL_DEG: float = 1.5
PRA_BB_DOR_WIND_LOAD_KPA: float = 0.75


@dataclass(frozen=True)
class PraBbDorFrnState:
    sync_error_deg: float
    effective_aperture_ft: float
    leaves_synchronized: bool


def pra_bb_dor_frn_eval(left_angle_deg: float, right_angle_deg: float, bay_width_ft: float) -> PraBbDorFrnState:
    sync_error_deg = abs(left_angle_deg - right_angle_deg)
    avg_rad = min(math.pi * 0.5, 0.5 * (left_angle_deg + right_angle_deg) * (math.pi / 180.0))
    effective_aperture_ft = max(4.0, bay_width_ft) * math.sin(avg_rad)
    leaves_synchronized = (sync_error_deg <= PRA_BB_DOR_SYNC_TOL_DEG) and (effective_aperture_ft > 3.5)
    return PraBbDorFrnState(sync_error_deg=sync_error_deg, effective_aperture_ft=effective_aperture_ft, leaves_synchronized=leaves_synchronized)


def pra_bb_dor_frn_verify_invariants() -> bool:
    p = pra_bb_dor_frn_eval(90.0, 90.0, 8.0)
    return p.leaves_synchronized and abs(p.effective_aperture_ft - 8.0) < 1e-4
