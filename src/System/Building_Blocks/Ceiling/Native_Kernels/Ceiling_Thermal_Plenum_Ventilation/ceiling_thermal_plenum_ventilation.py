# SPDX-License-Identifier: GPL-3.0-or-later
from dataclasses import dataclass

PRA_BB_CLG_MIN_ACH: float = 4.0
PRA_BB_CLG_SPEC_HEAT: float = 1.005
PRA_BB_CLG_AIR_RHO: float = 1.204


@dataclass(frozen=True)
class PraBbClgPlnState:
    air_changes_hr: float
    temp_rise_c: float
    plenum_cooled_ok: bool


def pra_bb_clg_pln_eval(volume_m3: float, flow_m3_per_hr: float, solar_gain_kw: float) -> PraBbClgPlnState:
    vol = max(1.0, volume_m3)
    flow = max(10.0, flow_m3_per_hr)
    air_changes_hr = flow / vol
    mass_flow = (flow / 3600.0) * PRA_BB_CLG_AIR_RHO
    temp_rise_c = max(0.0, solar_gain_kw) / (mass_flow * PRA_BB_CLG_SPEC_HEAT + 1e-6)
    plenum_cooled_ok = (air_changes_hr >= PRA_BB_CLG_MIN_ACH) and (temp_rise_c <= 8.0)
    return PraBbClgPlnState(air_changes_hr=air_changes_hr, temp_rise_c=temp_rise_c, plenum_cooled_ok=plenum_cooled_ok)


def pra_bb_clg_pln_verify_invariants() -> bool:
    p = pra_bb_clg_pln_eval(200.0, 1200.0, 1.5)
    return p.plenum_cooled_ok and abs(p.air_changes_hr - 6.0) < 1e-6
