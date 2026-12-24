# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WAL_MASS_COEFF: float = 14.5
PRA_BB_WAL_REF_OFFSET: float = 47.2
PRA_BB_WAL_FOAM_BONUS_DB: float = 6.5


@dataclass(frozen=True)
class PraBbWalState:
    stl_db: float
    echo_reduction_db: float
    barrier_effective: bool


def pra_bb_wal_eval(surface_mass_kg_m2: float, freq_hz: float, foam_depth_ft: float) -> PraBbWalState:
    m = max(1.0, surface_mass_kg_m2)
    f = max(50.0, freq_hz)
    fd = max(0.0, foam_depth_ft)
    stl_db = max(3.0, 20.0 * math.log10(m * f) - PRA_BB_WAL_REF_OFFSET)
    echo_reduction_db = (PRA_BB_WAL_FOAM_BONUS_DB * (1.0 - math.exp(-fd * 4.0))) if fd > 0.05 else 0.0
    barrier_effective = (stl_db + echo_reduction_db) >= 18.0
    return PraBbWalState(stl_db=stl_db, echo_reduction_db=echo_reduction_db, barrier_effective=barrier_effective)


def pra_bb_wal_verify_invariants() -> bool:
    p = pra_bb_wal_eval(45.0, 1000.0, 0.3)
    return p.barrier_effective and p.stl_db > 35.0 and p.echo_reduction_db > 3.0
