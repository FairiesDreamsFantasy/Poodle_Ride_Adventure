# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WLD_SEAWATER_RHO: float = 1025.0
PRA_BB_WLD_G: float = 9.80665
PRA_BB_WLD_ATM_KPA: float = 101.325


@dataclass(frozen=True)
class PraBbWldOcnState:
    phase_speed_mps: float
    bottom_pressure_kpa: float
    deep_water_regime: bool


def pra_bb_wld_ocn_eval(wavelength_m: float, water_depth_m: float, wave_height_m: float) -> PraBbWldOcnState:
    L = (0.5) if (wavelength_m < 0.5) else (wavelength_m)
    d = (0.1) if (water_depth_m < 0.1) else (water_depth_m)
    k = (2.0 * 3.14159265358979323846) / L
    kd = k * d
    phase_speed_mps = math.sqrt((PRA_BB_WLD_G / k) * math.tanh(kd))
    h_w = 0.0 if wave_height_m < 0.0 else wave_height_m
    bottom_pressure_kpa = PRA_BB_WLD_ATM_KPA + (PRA_BB_WLD_SEAWATER_RHO * PRA_BB_WLD_G * (d + 0.5 * h_w)) / 1000.0
    deep_water_regime = (d / L) >= 0.5
    return PraBbWldOcnState(phase_speed_mps=phase_speed_mps, bottom_pressure_kpa=bottom_pressure_kpa, deep_water_regime=deep_water_regime)


def pra_bb_wld_ocn_verify_invariants() -> bool:
    p = pra_bb_wld_ocn_eval(20.0, 15.0, 1.2)
    return p.deep_water_regime and p.phase_speed_mps > 5.0
