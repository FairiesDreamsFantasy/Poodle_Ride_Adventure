# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_DOR_ROLLER_MU: float = 0.025
PRA_BB_DOR_MAX_SPEED_FPS: float = 4.5
PRA_BB_DOR_GRAVITY: float = 9.80665


@dataclass(frozen=True)
class PraBbDorSldState:
    net_accel_mps2: float
    stop_energy_j: float
    track_motion_safe: bool


def pra_bb_dor_sld_eval(door_mass_kg: float, drive_force_n: float, track_pos_01: float) -> PraBbDorSldState:
    m = (5.0) if (door_mass_kg < 5.0) else (door_mass_kg)
    f_fric = PRA_BB_DOR_ROLLER_MU * m * PRA_BB_DOR_GRAVITY
    net_accel_mps2 = (drive_force_n - f_fric) / m
    clamped_p = max(0.0, min(1.0, track_pos_01))
    stop_energy_j = 0.5 * m * (PRA_BB_DOR_MAX_SPEED_FPS * 0.3048) * (PRA_BB_DOR_MAX_SPEED_FPS * 0.3048) * (1.0 - clamped_p * 0.3)
    track_motion_safe = (net_accel_mps2 >= 0.0) and (stop_energy_j < 120.0)
    return PraBbDorSldState(net_accel_mps2=net_accel_mps2, stop_energy_j=stop_energy_j, track_motion_safe=track_motion_safe)


def pra_bb_dor_sld_verify_invariants() -> bool:
    p = pra_bb_dor_sld_eval(40.0, 35.0, 0.5)
    return p.track_motion_safe and p.net_accel_mps2 > 0.4
