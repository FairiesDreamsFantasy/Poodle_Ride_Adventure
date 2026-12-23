# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_DFR_FRAME_W_FT: float = 20.0
PRA_BB_DFR_OPEN_H_FT: float = 20.0
PRA_BB_DFR_ALLOW_DEF_RATIO: float = 360.0


@dataclass(frozen=True)
class PraBbDfrState:
    midspan_deflection_mm: float
    jamb_bearing_kpa: float
    deflection_safe: bool


def pra_bb_dfr_eval(opening_width_ft: float, header_load_kn: float, jamb_modulus_gpa: float) -> PraBbDfrState:
    w = (2.0) if (opening_width_ft < 2.0) else (opening_width_ft)
    q = (0.1) if (header_load_kn < 0.1) else (header_load_kn)
    e_gpa = (1.0) if (jamb_modulus_gpa < 1.0) else (jamb_modulus_gpa)
    span_m = w * 0.3048
    midspan_deflection_mm = ((q * math.pow(span_m, 3.0)) / (48.0 * e_gpa * 1.2e-4)) * 1000.0
    jamb_bearing_kpa = (q * 0.5) / 0.04
    deflection_safe = midspan_deflection_mm <= ((span_m * 1000.0) / PRA_BB_DFR_ALLOW_DEF_RATIO)
    return PraBbDfrState(midspan_deflection_mm=midspan_deflection_mm, jamb_bearing_kpa=jamb_bearing_kpa, deflection_safe=deflection_safe)


def pra_bb_dfr_verify_invariants() -> bool:
    p = pra_bb_dfr_eval(16.0, 12.0, 20.0)
    return p.jamb_bearing_kpa > 100.0 and abs(PRA_BB_DFR_FRAME_W_FT - 20.0) < 1e-9
