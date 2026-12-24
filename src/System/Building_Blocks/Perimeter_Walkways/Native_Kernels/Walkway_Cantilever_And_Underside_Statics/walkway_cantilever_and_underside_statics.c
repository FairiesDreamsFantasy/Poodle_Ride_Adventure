/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "walkway_cantilever_and_underside_statics.h"

#include <math.h>

PraBbPwkState pra_bb_pwk_eval(double cantilever_ft, double slab_thick_ft, double rider_load_kg) {
    PraBbPwkState out;
    double L = cantilever_ft < 1.0 ? 1.0 : cantilever_ft;
    double t = slab_thick_ft < 0.2 ? 0.2 : slab_thick_ft;
    double load_kn = ((rider_load_kg < 0.0 ? 0.0 : rider_load_kg) * 9.80665) / 1000.0;
    double L_m = L * 0.3048;
    out.root_moment_knm = (load_kn * L_m) + 0.5 * PRA_BB_PWK_LIVE_LOAD_KPA * L_m * L_m;
    double I_m4 = (1.0 * pow(t * 0.3048, 3.0)) / 12.0;
    out.tip_deflection_mm = ((load_kn * pow(L_m, 3.0)) / (3.0 * 2.5e7 * I_m4)) * 1000.0;
    out.walkway_safe = (out.tip_deflection_mm < 15.0) && (L <= 24.0);
    return out;
}

bool pra_bb_pwk_verify_invariants(void) {
    PraBbPwkState p = pra_bb_pwk_eval(6.0, 0.8, 120.0);
    return p.walkway_safe && p.root_moment_knm > 5.0;
}
