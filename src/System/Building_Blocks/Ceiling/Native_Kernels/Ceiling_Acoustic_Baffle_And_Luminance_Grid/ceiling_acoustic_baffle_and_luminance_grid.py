# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_CLG_PANELS_X: float = 6.0
PRA_BB_CLG_PANELS_Y: float = 6.0
PRA_BB_CLG_BAFFLE_NRC: float = 0.85


@dataclass(frozen=True)
class PraBbClgBafState:
    effective_sabins: float
    medallion_pulse_01: float
    acoustic_damped_ok: bool


def pra_bb_clg_baf_eval(room_area_ft2: float, baffle_coverage_01: float, time_sec: float) -> PraBbClgBafState:
    cov = max(0.0, min(1.0, baffle_coverage_01))
    area = (10.0) if (room_area_ft2 < 10.0) else (room_area_ft2)
    effective_sabins = area * cov * PRA_BB_CLG_BAFFLE_NRC
    medallion_pulse_01 = 0.92 + 0.08 * math.sin(time_sec * 1.2)
    acoustic_damped_ok = effective_sabins > 10.0 and medallion_pulse_01 >= 0.80
    return PraBbClgBafState(effective_sabins=effective_sabins, medallion_pulse_01=medallion_pulse_01, acoustic_damped_ok=acoustic_damped_ok)


def pra_bb_clg_baf_verify_invariants() -> bool:
    p = pra_bb_clg_baf_eval(400.0, 0.60, 1.0)
    return p.acoustic_damped_ok and p.effective_sabins > 150.0
