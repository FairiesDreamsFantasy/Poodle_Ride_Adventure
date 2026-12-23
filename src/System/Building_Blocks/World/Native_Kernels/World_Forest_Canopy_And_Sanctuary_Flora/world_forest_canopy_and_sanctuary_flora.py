# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WLD_LEAF_K: float = 0.58
PRA_BB_WLD_SANCTUARY_GLOW: float = 0.82
PRA_BB_WLD_ALBEDO_GRASS: float = 0.24


@dataclass(frozen=True)
class PraBbWldCanState:
    canopy_transmitted_par: float
    evap_index_01: float
    flora_thriving: bool


def pra_bb_wld_can_eval(leaf_area_idx: float, incident_par: float, soil_moisture_01: float) -> PraBbWldCanState:
    lai = max(0.0, leaf_area_idx)
    sm = max(0.0, min(1.0, soil_moisture_01))
    canopy_transmitted_par = max(0.0, incident_par) * math.exp(-PRA_BB_WLD_LEAF_K * lai)
    evap_index_01 = sm * (1.0 - math.exp(-0.7 * lai))
    flora_thriving = (sm >= 0.25) and (canopy_transmitted_par > 5.0)
    return PraBbWldCanState(canopy_transmitted_par=canopy_transmitted_par, evap_index_01=evap_index_01, flora_thriving=flora_thriving)


def pra_bb_wld_can_verify_invariants() -> bool:
    p = pra_bb_wld_can_eval(3.0, 800.0, 0.55)
    return p.flora_thriving and p.canopy_transmitted_par > 100.0
