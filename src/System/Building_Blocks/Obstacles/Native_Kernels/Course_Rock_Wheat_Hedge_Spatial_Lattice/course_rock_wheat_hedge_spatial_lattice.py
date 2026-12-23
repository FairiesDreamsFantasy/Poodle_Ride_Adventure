# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_OBS_HEDGE_STEP1_FT: float = 328.0
PRA_BB_OBS_CAVE_STEP_FT: float = 2624.0
PRA_BB_OBS_BEEP_NEAR_FT: float = 100.0


@dataclass(frozen=True)
class PraBbObsLatState:
    dist_to_obs_ft: float
    beep_interval_ms: float
    in_alert_zone: bool


def pra_bb_obs_lat_eval(current_dist_ft: float, next_obs_dist_ft: float, course_len_ft: float) -> PraBbObsLatState:
    d = next_obs_dist_ft - current_dist_ft
    dist_to_obs_ft = d
    if d > 0.0 and d < 100.0: beep_interval_ms = 100.0
    elif d > 0.0 and d < 300.0: beep_interval_ms = 300.0
    elif d > 0.0 and d < 600.0: beep_interval_ms = 600.0
    else: beep_interval_ms = 0.0
    in_alert_zone = (beep_interval_ms > 0.0) and (next_obs_dist_ft <= course_len_ft)
    return PraBbObsLatState(dist_to_obs_ft=dist_to_obs_ft, beep_interval_ms=beep_interval_ms, in_alert_zone=in_alert_zone)


def pra_bb_obs_lat_verify_invariants() -> bool:
    p = pra_bb_obs_lat_eval(520.0, 600.0, 5000.0)
    return p.in_alert_zone and abs(p.beep_interval_ms - 100.0) < 1e-6
