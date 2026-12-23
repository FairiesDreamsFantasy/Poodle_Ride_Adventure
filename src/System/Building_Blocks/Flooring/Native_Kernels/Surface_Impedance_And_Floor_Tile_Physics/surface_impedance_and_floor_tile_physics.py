# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_FLR_PAW_Z: float = 1.48e6
PRA_BB_FLR_CERAMIC_MU: float = 0.42
PRA_BB_FLR_CARPET_ALPHA: float = 0.55


@dataclass(frozen=True)
class PraBbFlrState:
    transmission_t: float
    slip_margin: float
    footing_stable: bool


def pra_bb_flr_eval(density_kg_m3: float, wavespeed_mps: float, surface_mu: float) -> PraBbFlrState:
    rho = (50.0) if (density_kg_m3 < 50.0) else (density_kg_m3)
    c = (80.0) if (wavespeed_mps < 80.0) else (wavespeed_mps)
    z_floor = rho * c
    sum_z = PRA_BB_FLR_PAW_Z + z_floor
    transmission_t = (4.0 * PRA_BB_FLR_PAW_Z * z_floor) / (sum_z * sum_z)
    mu = (0.05) if (surface_mu < 0.05) else (surface_mu)
    slip_margin = mu / PRA_BB_FLR_CERAMIC_MU
    footing_stable = (slip_margin >= 0.65) and (transmission_t > 0.01)
    return PraBbFlrState(transmission_t=transmission_t, slip_margin=slip_margin, footing_stable=footing_stable)


def pra_bb_flr_verify_invariants() -> bool:
    p = pra_bb_flr_eval(2400.0, 5100.0, 0.60)
    return p.footing_stable and p.transmission_t > 0.25 and p.slip_margin > 1.2
