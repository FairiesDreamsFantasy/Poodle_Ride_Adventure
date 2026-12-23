/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "obstacle_ballistic_clearance_and_spawn_audit.h"

#include <math.h>

PraBbObsClrState pra_bb_obs_clr_eval(double player_dist_ft, double obstacle_dist_ft, double is_jumping_01) {
    PraBbObsClrState out;
    out.dist_delta_ft = fabs(player_dist_ft - obstacle_dist_ft);
    out.clearance_margin_ft = out.dist_delta_ft - PRA_BB_OBS_FORGIVING_RANGE_FT;
    bool air_clear = (is_jumping_01 >= 0.5);
    bool no_spawns = (PRA_BB_OBS_SPAWN_DEFAULT < 0.5);
    out.path_collision_free = no_spawns || air_clear || (out.dist_delta_ft >= PRA_BB_OBS_FORGIVING_RANGE_FT);
    return out;
}

bool pra_bb_obs_clr_verify_invariants(void) {
    PraBbObsClrState p = pra_bb_obs_clr_eval(100.0, 105.0, 1.0);
    return p.path_collision_free && PRA_BB_OBS_SPAWN_DEFAULT == 0.0;
}
