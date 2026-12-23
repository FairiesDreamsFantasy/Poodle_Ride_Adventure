# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WLD_FOG_COEFF: float = 3.912
PRA_BB_WLD_RAIN_DRAG: float = 0.45
PRA_BB_WLD_AIR_DENSITY: float = 1.225


@dataclass(frozen=True)
class PraBbWldWthState:
    rain_speed_mps: float
    visibility_km: float
    storm_advisory: bool


def pra_bb_wld_wth_eval(drop_diam_mm: float, extinction_km_inv: float, wind_mph: float) -> PraBbWldWthState:
    dm = (0.2) if (drop_diam_mm < 0.2) else (drop_diam_mm)
    sig = (0.01) if (extinction_km_inv < 0.01) else (extinction_km_inv)
    rain_speed_mps = 3.78 * math.sqrt(dm)
    visibility_km = PRA_BB_WLD_FOG_COEFF / sig
    storm_advisory = (wind_mph >= 25.0) or (visibility_km < 1.0)
    return PraBbWldWthState(rain_speed_mps=rain_speed_mps, visibility_km=visibility_km, storm_advisory=storm_advisory)


def pra_bb_wld_wth_verify_invariants() -> bool:
    p = pra_bb_wld_wth_eval(2.5, 0.5, 12.0)
    return (not p.storm_advisory) and p.rain_speed_mps > 5.5 and p.visibility_km > 7.0
