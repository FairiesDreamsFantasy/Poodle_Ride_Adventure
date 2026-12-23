/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "tarcist_sky_and_cellar_ramp_geometry.h"

#include <math.h>

PraBbRmpState pra_bb_rmp_eval(double pos_x_ft, double rise_ft, double run_ft) {
    PraBbRmpState out;
    double r = run_ft < 1.0 ? 1.0 : run_ft;
    out.grade_ratio = rise_ft / r;
    out.slope_deg = atan(out.grade_ratio) * (180.0 / 3.14159265358979323846);
    double x_min = 20.0 - PRA_BB_RMP_SKY_WIDTH_FT;
    out.within_19_5ft_lane = (pos_x_ft >= x_min) && (pos_x_ft <= 20.0);
    return out;
}

bool pra_bb_rmp_verify_invariants(void) {
    PraBbRmpState p = pra_bb_rmp_eval(10.0, 12.0, 60.0);
    return p.within_19_5ft_lane && fabs(PRA_BB_RMP_SKY_WIDTH_FT - 19.5) < 1e-9 && fabs(p.grade_ratio - 0.2) < 1e-6;
}
