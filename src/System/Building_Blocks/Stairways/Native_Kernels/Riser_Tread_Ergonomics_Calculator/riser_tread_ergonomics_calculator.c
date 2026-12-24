/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "riser_tread_ergonomics_calculator.h"

#include <math.h>

PraBbStrState pra_bb_str_eval(double riser_in, double tread_in, double stair_width_ft) {
    PraBbStrState out;
    double r = riser_in < 3.0 ? 3.0 : riser_in;
    double t = tread_in < 6.0 ? 6.0 : tread_in;
    out.blondel_sum_in = 2.0 * r + t;
    out.pitch_deg = atan2(r, t) * (180.0 / 3.14159265358979323846);
    out.ergonomic_compliant = (out.blondel_sum_in >= PRA_BB_STR_BLONDEL_MIN_IN)
        && (out.blondel_sum_in <= PRA_BB_STR_BLONDEL_MAX_IN)
        && (out.pitch_deg <= PRA_BB_STR_MAX_PITCH_DEG)
        && (stair_width_ft >= 4.0);
    return out;
}

bool pra_bb_str_verify_invariants(void) {
    PraBbStrState p = pra_bb_str_eval(7.0, 11.0, 6.0);
    return p.ergonomic_compliant && fabs(p.blondel_sum_in - 25.0) < 1e-6;
}
