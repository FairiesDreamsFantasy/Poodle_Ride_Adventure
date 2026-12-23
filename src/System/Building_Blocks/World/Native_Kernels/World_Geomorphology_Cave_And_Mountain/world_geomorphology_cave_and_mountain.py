# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WLD_TALUS_DEG: float = 34.0
PRA_BB_WLD_STEFAN_BOLTZ: float = 5.670374e-8
PRA_BB_WLD_CAVE_ALPHA: float = 0.18


@dataclass(frozen=True)
class PraBbWldGeoState:
    slope_stability_sf: float
    cave_rt60_s: float
    slope_stable: bool


def pra_bb_wld_geo_eval(slope_deg: float, cavern_vol_m3: float, cavern_surf_m2: float) -> PraBbWldGeoState:
    s_rad = max(1.0, min(85.0, slope_deg)) * (math.pi / 180.0)
    talus_rad = PRA_BB_WLD_TALUS_DEG * (math.pi / 180.0)
    slope_stability_sf = math.tan(talus_rad) / math.tan(s_rad)
    v = max(10.0, cavern_vol_m3)
    s = max(10.0, cavern_surf_m2)
    cave_rt60_s = (0.161 * v) / (-s * math.log(1.0 - PRA_BB_WLD_CAVE_ALPHA))
    slope_stable = slope_stability_sf >= 1.15
    return PraBbWldGeoState(slope_stability_sf=slope_stability_sf, cave_rt60_s=cave_rt60_s, slope_stable=slope_stable)


def pra_bb_wld_geo_verify_invariants() -> bool:
    p = pra_bb_wld_geo_eval(22.0, 1800.0, 900.0)
    return p.slope_stable and p.cave_rt60_s > 1.0
