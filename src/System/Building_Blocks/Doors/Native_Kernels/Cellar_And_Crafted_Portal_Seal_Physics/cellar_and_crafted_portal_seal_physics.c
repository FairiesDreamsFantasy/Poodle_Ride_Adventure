/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "cellar_and_crafted_portal_seal_physics.h"

#include <math.h>

PraBbDorCelState pra_bb_dor_cel_eval(double gasket_comp_01, double pressure_diff_pa, double latch_engage_01) {
    PraBbDorCelState out;
    double comp = gasket_comp_01 < 0.0 ? 0.0 : (gasket_comp_01 > 1.0 ? 1.0 : gasket_comp_01);
    double pd = pressure_diff_pa < 0.0 ? 0.0 : pressure_diff_pa;
    out.air_leak_cfm = (1.0 - comp) * sqrt(pd) * 1.4;
    out.acoustic_seal_db = 22.0 + 18.0 * comp;
    out.cellar_portal_sealed = (latch_engage_01 >= 0.85) && (out.air_leak_cfm <= 5.0);
    return out;
}

bool pra_bb_dor_cel_verify_invariants(void) {
    PraBbDorCelState p = pra_bb_dor_cel_eval(0.92, 25.0, 1.0);
    return p.cellar_portal_sealed && p.acoustic_seal_db > 35.0;
}
