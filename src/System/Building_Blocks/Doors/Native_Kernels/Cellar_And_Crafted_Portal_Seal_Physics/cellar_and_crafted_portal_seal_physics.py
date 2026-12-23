# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_DOR_CELLAR_Y: float = 1320.0
PRA_BB_DOR_CELLAR_H_FT: float = 20.0
PRA_BB_DOR_CELLAR_W_FT: float = 16.0


@dataclass(frozen=True)
class PraBbDorCelState:
    air_leak_cfm: float
    acoustic_seal_db: float
    cellar_portal_sealed: bool


def pra_bb_dor_cel_eval(gasket_comp_01: float, pressure_diff_pa: float, latch_engage_01: float) -> PraBbDorCelState:
    comp = max(0.0, min(1.0, gasket_comp_01))
    pd = (0.0) if (pressure_diff_pa < 0.0) else (pressure_diff_pa)
    air_leak_cfm = (1.0 - comp) * math.sqrt(pd) * 1.4
    acoustic_seal_db = 22.0 + 18.0 * comp
    cellar_portal_sealed = (latch_engage_01 >= 0.85) and (air_leak_cfm <= 5.0)
    return PraBbDorCelState(air_leak_cfm=air_leak_cfm, acoustic_seal_db=acoustic_seal_db, cellar_portal_sealed=cellar_portal_sealed)


def pra_bb_dor_cel_verify_invariants() -> bool:
    p = pra_bb_dor_cel_eval(0.92, 25.0, 1.0)
    return p.cellar_portal_sealed and p.acoustic_seal_db > 35.0
