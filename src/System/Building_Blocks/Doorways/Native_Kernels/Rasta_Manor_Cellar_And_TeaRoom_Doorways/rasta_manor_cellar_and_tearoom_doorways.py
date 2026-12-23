# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_DWY_CELLAR_Y_FT: float = 1320.0
PRA_BB_DWY_CELLAR_W_FT: float = 16.0
PRA_BB_DWY_TEAROOM_MIN_FT: float = 30.0


@dataclass(frozen=True)
class PraBbDwyState:
    cellar_portal_dist_ft: float
    passage_clearance_ft: float
    portal_passable: bool


def pra_bb_dwy_eval(player_x_ft: float, player_y_ft: float, threshold_w_ft: float) -> PraBbDwyState:
    dx = player_x_ft - 10.0
    dy = player_y_ft - PRA_BB_DWY_CELLAR_Y_FT
    cellar_portal_dist_ft = math.sqrt(dx * dx + dy * dy)
    w = (1.0) if (threshold_w_ft < 1.0) else (threshold_w_ft)
    passage_clearance_ft = (w - 4.0) * 0.5
    in_cellar_slot = (player_x_ft >= 2.0 and player_x_ft <= 18.0 and abs(dy) <= 20.0)
    tearoom_ok = (w >= PRA_BB_DWY_TEAROOM_MIN_FT and w <= 40.0)
    portal_passable = in_cellar_slot or tearoom_ok
    return PraBbDwyState(cellar_portal_dist_ft=cellar_portal_dist_ft, passage_clearance_ft=passage_clearance_ft, portal_passable=portal_passable)


def pra_bb_dwy_verify_invariants() -> bool:
    p = pra_bb_dwy_eval(10.0, 1320.0, 35.0)
    return p.portal_passable and p.cellar_portal_dist_ft < 1e-6 and p.passage_clearance_ft > 15.0
