# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_OBS_CORRIDOR_Y: float = 200.0
PRA_BB_OBS_MIN_TABLE_GAP: float = 24.0
PRA_BB_OBS_DOOR_MIN_W: float = 30.0


@dataclass(frozen=True)
class PraBbObsTeaState:
    corridor_margin_ft: float
    door_margin_ft: float
    tearoom_passable: bool


def pra_bb_obs_tea_eval(table_y_ft: float, table_radius_ft: float, door_width_ft: float) -> PraBbObsTeaState:
    dist_y = abs(table_y_ft - PRA_BB_OBS_CORRIDOR_Y) - table_radius_ft
    corridor_margin_ft = dist_y
    door_margin_ft = door_width_ft - PRA_BB_OBS_DOOR_MIN_W
    tearoom_passable = (dist_y >= 12.0) and (door_margin_ft >= 0.0)
    return PraBbObsTeaState(corridor_margin_ft=corridor_margin_ft, door_margin_ft=door_margin_ft, tearoom_passable=tearoom_passable)


def pra_bb_obs_tea_verify_invariants() -> bool:
    p = pra_bb_obs_tea_eval(160.0, 8.0, 35.0)
    return p.tearoom_passable and p.corridor_margin_ft >= 32.0
