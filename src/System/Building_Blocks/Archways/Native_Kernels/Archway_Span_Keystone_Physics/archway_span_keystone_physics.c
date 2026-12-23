/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "archway_span_keystone_physics.h"

#include <math.h>

PraBbArchState pra_bb_arch_eval(double span_ft, double rise_ft, double crown_load_kn) {
    PraBbArchState out;
    double s = span_ft < 1.0 ? 1.0 : span_ft;
    double r = rise_ft < 0.25 ? 0.25 : rise_ft;
    double w = crown_load_kn < 0.0 ? 0.0 : crown_load_kn;
    /* Horizontal abutment thrust H = w * L / (8 * r) */
    out.thrust_kn = (w * s) / (8.0 * r);
    /* Voussoir keystone contact area ~ 0.12 m^2 per unit thickness */
    double shear_reserve = out.thrust_kn * PRA_BB_ARCH_KEYSTONE_MU;
    out.keystone_compressive_mpa = (out.thrust_kn + w * 0.5) / 120.0;
    out.clear_opening_ok = (s >= 6.0) && (shear_reserve > w * 0.15) && (out.keystone_compressive_mpa < 25.0);
    return out;
}

bool pra_bb_arch_verify_invariants(void) {
    PraBbArchState p = pra_bb_arch_eval(16.0, 4.0, 32.0);
    return p.clear_opening_ok && fabs(PRA_BB_ARCH_STD_SPAN_FT - 16.0) < 1e-9 && p.thrust_kn > 15.0;
}
