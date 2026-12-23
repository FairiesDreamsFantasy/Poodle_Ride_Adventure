# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_WLD_SOLAR_CONST: float = 1361.0
PRA_BB_WLD_NIGHT_START_H: float = 16.0
PRA_BB_WLD_NIGHT_END_H: float = 3.0


@dataclass(frozen=True)
class PraBbWldClmState:
    direct_irradiance_wm2: float
    blue_light_scale_01: float
    night_wellness_active: bool


def pra_bb_wld_clm_eval(hour_0_24: float, cloud_cover_01: float, air_mass: float) -> PraBbWldClmState:
    hr = math.fmod(hour_0_24 + 24.0 if hour_0_24 < 0.0 else hour_0_24, 24.0)
    night_wellness_active = (hr >= PRA_BB_WLD_NIGHT_START_H) or (hr < PRA_BB_WLD_NIGHT_END_H)
    cc = max(0.0, min(1.0, cloud_cover_01))
    am = max(1.0, air_mass)
    direct_irradiance_wm2 = PRA_BB_WLD_SOLAR_CONST * math.exp(-0.14 * am) * (1.0 - 0.75 * math.pow(cc, 3.4))
    blue_light_scale_01 = 0.35 if night_wellness_active else 1.0
    return PraBbWldClmState(direct_irradiance_wm2=direct_irradiance_wm2, blue_light_scale_01=blue_light_scale_01, night_wellness_active=night_wellness_active)


def pra_bb_wld_clm_verify_invariants() -> bool:
    p = pra_bb_wld_clm_eval(20.0, 0.2, 1.5)
    return p.night_wellness_active and p.blue_light_scale_01 < 0.5
