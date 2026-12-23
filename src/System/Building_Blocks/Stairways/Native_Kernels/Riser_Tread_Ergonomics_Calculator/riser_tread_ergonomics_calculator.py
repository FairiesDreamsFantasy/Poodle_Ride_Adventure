# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_STR_BLONDEL_MIN_IN: float = 24.0
PRA_BB_STR_BLONDEL_MAX_IN: float = 25.5
PRA_BB_STR_MAX_PITCH_DEG: float = 38.0


@dataclass(frozen=True)
class PraBbStrState:
    blondel_sum_in: float
    pitch_deg: float
    ergonomic_compliant: bool


def pra_bb_str_eval(riser_in: float, tread_in: float, stair_width_ft: float) -> PraBbStrState:
    r = max(3.0, riser_in)
    t = max(6.0, tread_in)
    blondel_sum_in = 2.0 * r + t
    pitch_deg = math.atan2(r, t) * (180.0 / math.pi)
    ergonomic_compliant = (
        (PRA_BB_STR_BLONDEL_MIN_IN <= blondel_sum_in <= PRA_BB_STR_BLONDEL_MAX_IN)
        and (pitch_deg <= PRA_BB_STR_MAX_PITCH_DEG)
        and (stair_width_ft >= 4.0)
    )
    return PraBbStrState(blondel_sum_in=blondel_sum_in, pitch_deg=pitch_deg, ergonomic_compliant=ergonomic_compliant)


def pra_bb_str_verify_invariants() -> bool:
    p = pra_bb_str_eval(7.0, 11.0, 6.0)
    return p.ergonomic_compliant and abs(p.blondel_sum_in - 25.0) < 1e-6
