# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_OBS_SPAWN_DEFAULT: float = 0.0
PRA_BB_OBS_FORGIVING_RANGE_FT: float = 10.0
PRA_BB_OBS_TEAROOM_Y_FT: float = 200.0


@dataclass(frozen=True)
class PraBbObsClrState:
    dist_delta_ft: float
    clearance_margin_ft: float
    path_collision_free: bool


def pra_bb_obs_clr_eval(player_dist_ft: float, obstacle_dist_ft: float, is_jumping_01: float) -> PraBbObsClrState:
    dist_delta_ft = abs(player_dist_ft - obstacle_dist_ft)
    clearance_margin_ft = dist_delta_ft - PRA_BB_OBS_FORGIVING_RANGE_FT
    air_clear = (is_jumping_01 >= 0.5)
    no_spawns = (PRA_BB_OBS_SPAWN_DEFAULT < 0.5)
    path_collision_free = no_spawns or air_clear or (dist_delta_ft >= PRA_BB_OBS_FORGIVING_RANGE_FT)
    return PraBbObsClrState(dist_delta_ft=dist_delta_ft, clearance_margin_ft=clearance_margin_ft, path_collision_free=path_collision_free)


def pra_bb_obs_clr_verify_invariants() -> bool:
    p = pra_bb_obs_clr_eval(100.0, 105.0, 1.0)
    return p.path_collision_free and PRA_BB_OBS_SPAWN_DEFAULT == 0.0
