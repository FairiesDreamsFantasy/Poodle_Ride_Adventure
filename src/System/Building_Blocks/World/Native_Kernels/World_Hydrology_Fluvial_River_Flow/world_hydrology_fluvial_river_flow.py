# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WLD_MANNING_N: float = 0.035
PRA_BB_WLD_GRAVITY: float = 9.80665
PRA_BB_WLD_BRIDGE_CLEAR_FT: float = 12.0


@dataclass(frozen=True)
class PraBbWldHydState:
    velocity_mps: float
    discharge_m3s: float
    subcritical_froude_ok: bool


def pra_bb_wld_hyd_eval(hyd_radius_m: float, channel_slope: float, channel_area_m2: float) -> PraBbWldHydState:
    R = (0.05) if (hyd_radius_m < 0.05) else (hyd_radius_m)
    S = (1e-5) if (channel_slope < 1e-5) else (channel_slope)
    A = (0.1) if (channel_area_m2 < 0.1) else (channel_area_m2)
    velocity_mps = (1.0 / PRA_BB_WLD_MANNING_N) * math.pow(R, 2.0 / 3.0) * math.sqrt(S)
    discharge_m3s = velocity_mps * A
    fr = velocity_mps / math.sqrt(PRA_BB_WLD_GRAVITY * R)
    subcritical_froude_ok = fr < 1.0
    return PraBbWldHydState(velocity_mps=velocity_mps, discharge_m3s=discharge_m3s, subcritical_froude_ok=subcritical_froude_ok)


def pra_bb_wld_hyd_verify_invariants() -> bool:
    p = pra_bb_wld_hyd_eval(1.2, 0.001, 24.0)
    return p.subcritical_froude_ok and p.discharge_m3s > 10.0
