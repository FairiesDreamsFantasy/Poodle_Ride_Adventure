/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "course_rock_wheat_hedge_spatial_lattice.h"

#include <math.h>

PraBbObsLatState pra_bb_obs_lat_eval(double current_dist_ft, double next_obs_dist_ft, double course_len_ft) {
    PraBbObsLatState out;
    double d = next_obs_dist_ft - current_dist_ft;
    out.dist_to_obs_ft = d;
    if (d > 0.0 && d < 100.0) out.beep_interval_ms = 100.0;
    else if (d > 0.0 && d < 300.0) out.beep_interval_ms = 300.0;
    else if (d > 0.0 && d < 600.0) out.beep_interval_ms = 600.0;
    else out.beep_interval_ms = 0.0;
    out.in_alert_zone = (out.beep_interval_ms > 0.0) && (next_obs_dist_ft <= course_len_ft);
    return out;
}

bool pra_bb_obs_lat_verify_invariants(void) {
    PraBbObsLatState p = pra_bb_obs_lat_eval(520.0, 600.0, 5000.0);
    return p.in_alert_zone && fabs(p.beep_interval_ms - 100.0) < 1e-6;
}
