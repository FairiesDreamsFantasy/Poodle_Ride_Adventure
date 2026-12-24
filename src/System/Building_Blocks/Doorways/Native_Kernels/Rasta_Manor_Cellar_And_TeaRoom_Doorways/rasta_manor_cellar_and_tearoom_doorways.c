/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rasta_manor_cellar_and_tearoom_doorways.h"

#include <math.h>

PraBbDwyState pra_bb_dwy_eval(double player_x_ft, double player_y_ft, double threshold_w_ft) {
    PraBbDwyState out;
    double dx = player_x_ft - 10.0;
    double dy = player_y_ft - PRA_BB_DWY_CELLAR_Y_FT;
    out.cellar_portal_dist_ft = sqrt(dx * dx + dy * dy);
    double w = threshold_w_ft < 1.0 ? 1.0 : threshold_w_ft;
    out.passage_clearance_ft = (w - 4.0) * 0.5;
    bool in_cellar_slot = (player_x_ft >= 2.0 && player_x_ft <= 18.0 && fabs(dy) <= 20.0);
    bool tearoom_ok = (w >= PRA_BB_DWY_TEAROOM_MIN_FT && w <= 40.0);
    out.portal_passable = in_cellar_slot || tearoom_ok;
    return out;
}

bool pra_bb_dwy_verify_invariants(void) {
    PraBbDwyState p = pra_bb_dwy_eval(10.0, 1320.0, 35.0);
    return p.portal_passable && p.cellar_portal_dist_ft < 1e-6 && p.passage_clearance_ft > 15.0;
}
