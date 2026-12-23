/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "brick_course_bond_statics.h"

#include <math.h>

PraBbBrkState pra_bb_brk_eval(double wall_span_ft, double wall_height_ft, double mortar_thickness_ft) {
    PraBbBrkState out;
    double span = wall_span_ft < 0.5 ? 0.5 : wall_span_ft;
    double h = wall_height_ft < 0.2 ? 0.2 : wall_height_ft;
    double mort = mortar_thickness_ft < 0.01 ? 0.01 : mortar_thickness_ft;
    double unit_w = PRA_BB_BRK_LEN_FT + mort;
    double unit_h = PRA_BB_BRK_H_FT + mort;
    double cols = ceil(span / unit_w);
    double rows = ceil(h / unit_h);
    out.brick_count_est = cols * rows;
    out.bond_interlock_idx = PRA_BB_BRK_LAP_RATIO * (1.0 - mort / (unit_h + 0.1));
    out.course_aligned = (out.brick_count_est >= 1.0) && (out.bond_interlock_idx > 0.30);
    return out;
}

bool pra_bb_brk_verify_invariants(void) {
    PraBbBrkState p = pra_bb_brk_eval(20.0, 10.0, 0.025);
    return p.course_aligned && p.brick_count_est >= 1500.0;
}
