# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WLD_SCALE_H_M: float = 8500.0
PRA_BB_WLD_BLUE_NM: float = 450.0
PRA_BB_WLD_RED_NM: float = 650.0


@dataclass(frozen=True)
class PraBbWldSkyState:
    pressure_ratio: float
    rel_rayleigh_scatter: float
    daylight_sky_valid: bool


def pra_bb_wld_sky_eval(altitude_m: float, wavelength_nm: float, sun_elev_deg: float) -> PraBbWldSkyState:
    alt = (0.0) if (altitude_m < 0.0) else (altitude_m)
    lam = (380.0) if (wavelength_nm < 380.0) else (wavelength_nm)
    pressure_ratio = math.exp(-alt / PRA_BB_WLD_SCALE_H_M)
    rel_rayleigh_scatter = math.pow(550.0 / lam, 4.0) * pressure_ratio
    daylight_sky_valid = (sun_elev_deg > 0.0) and (pressure_ratio > 0.05)
    return PraBbWldSkyState(pressure_ratio=pressure_ratio, rel_rayleigh_scatter=rel_rayleigh_scatter, daylight_sky_valid=daylight_sky_valid)


def pra_bb_wld_sky_verify_invariants() -> bool:
    p = pra_bb_wld_sky_eval(100.0, 450.0, 42.0)
    return p.daylight_sky_valid and p.rel_rayleigh_scatter > 2.0
