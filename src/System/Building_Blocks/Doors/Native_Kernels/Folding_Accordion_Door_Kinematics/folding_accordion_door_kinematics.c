/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "folding_accordion_door_kinematics.h"

#include <math.h>

PraBbDorFldState pra_bb_dor_fld_eval(double total_span_ft, double fold_fraction_01, double panel_count) {
    PraBbDorFldState out;
    double n = panel_count < 2.0 ? 2.0 : panel_count;
    double ff = fold_fraction_01 < 0.0 ? 0.0 : (fold_fraction_01 > 1.0 ? 1.0 : fold_fraction_01);
    out.stack_thickness_ft = n * PRA_BB_DOR_PANEL_THICK * ff + 0.1;
    out.clear_walk_ft = ((total_span_ft < 3.0 ? 3.0 : total_span_ft) - out.stack_thickness_ft) * ff;
    out.accordion_clear_ok = (out.stack_thickness_ft <= PRA_BB_DOR_MAX_STACK_FT) && (out.clear_walk_ft >= 2.0 || ff < 0.25);
    return out;
}

bool pra_bb_dor_fld_verify_invariants(void) {
    PraBbDorFldState p = pra_bb_dor_fld_eval(12.0, 1.0, 6.0);
    return p.accordion_clear_ok && p.clear_walk_ft > 9.0;
}
