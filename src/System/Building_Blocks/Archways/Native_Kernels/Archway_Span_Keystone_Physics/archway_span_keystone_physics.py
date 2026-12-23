# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_ARCH_STD_SPAN_FT: float = 16.0
PRA_BB_ARCH_KEYSTONE_MU: float = 0.62
PRA_BB_ARCH_MIN_SAFETY: float = 1.50


@dataclass(frozen=True)
class PraBbArchState:
    thrust_kn: float
    keystone_compressive_mpa: float
    clear_opening_ok: bool


def pra_bb_arch_eval(span_ft: float, rise_ft: float, crown_load_kn: float) -> PraBbArchState:
    s = (1.0) if (span_ft < 1.0) else (span_ft)
    r = (0.25) if (rise_ft < 0.25) else (rise_ft)
    w = (0.0) if (crown_load_kn < 0.0) else (crown_load_kn)
    # Horizontal abutment thrust H = w * L / (8 * r)
    thrust_kn = (w * s) / (8.0 * r)
    # Voussoir keystone contact area ~ 0.12 m^2 per unit thickness
    shear_reserve = thrust_kn * PRA_BB_ARCH_KEYSTONE_MU
    keystone_compressive_mpa = (thrust_kn + w * 0.5) / 120.0
    clear_opening_ok = (s >= 6.0) and (shear_reserve > w * 0.15) and (keystone_compressive_mpa < 25.0)
    return PraBbArchState(thrust_kn=thrust_kn, keystone_compressive_mpa=keystone_compressive_mpa, clear_opening_ok=clear_opening_ok)


def pra_bb_arch_verify_invariants() -> bool:
    p = pra_bb_arch_eval(16.0, 4.0, 32.0)
    return p.clear_opening_ok and abs(PRA_BB_ARCH_STD_SPAN_FT - 16.0) < 1e-9 and p.thrust_kn > 15.0
