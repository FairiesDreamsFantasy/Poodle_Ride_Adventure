/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "pillar_column_slenderness_and_punching_shear.h"

#include <math.h>

PraBbObsPilState pra_bb_obs_pil_eval(double col_height_ft, double col_radius_ft, double axial_load_kn) {
    PraBbObsPilState out;
    double h = col_height_ft < 2.0 ? 2.0 : col_height_ft;
    double r = col_radius_ft < 0.2 ? 0.2 : col_radius_ft;
    double L_m = h * 0.3048;
    double r_m = r * 0.3048;
    double I_m4 = 0.25 * 3.14159265358979323846 * pow(r_m, 4.0);
    out.euler_crit_kn = (PRA_BB_OBS_PI_SQ * 2.5e7 * I_m4) / (L_m * L_m);
    out.slenderness_ratio = L_m / (0.5 * r_m);
    out.column_safe = (out.euler_crit_kn > axial_load_kn * 2.0) && (out.slenderness_ratio < 120.0);
    return out;
}

bool pra_bb_obs_pil_verify_invariants(void) {
    PraBbObsPilState p = pra_bb_obs_pil_eval(12.0, 1.0, 150.0);
    return p.column_safe && p.euler_crit_kn > 500.0;
}
