/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "tea_room_corridor_exclusion_field.h"

#include <math.h>

PraBbObsTeaState pra_bb_obs_tea_eval(double table_y_ft, double table_radius_ft, double door_width_ft) {
    PraBbObsTeaState out;
    double dist_y = fabs(table_y_ft - PRA_BB_OBS_CORRIDOR_Y) - table_radius_ft;
    out.corridor_margin_ft = dist_y;
    out.door_margin_ft = door_width_ft - PRA_BB_OBS_DOOR_MIN_W;
    out.tearoom_passable = (dist_y >= 12.0) && (out.door_margin_ft >= 0.0);
    return out;
}

bool pra_bb_obs_tea_verify_invariants(void) {
    PraBbObsTeaState p = pra_bb_obs_tea_eval(160.0, 8.0, 35.0);
    return p.tearoom_passable && p.corridor_margin_ft >= 32.0;
}
