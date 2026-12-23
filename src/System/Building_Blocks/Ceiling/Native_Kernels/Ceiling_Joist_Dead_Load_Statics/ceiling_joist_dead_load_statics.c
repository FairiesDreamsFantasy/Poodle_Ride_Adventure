/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "ceiling_joist_dead_load_statics.h"

#include <math.h>

PraBbClgJstState pra_bb_clg_jst_eval(double joist_span_ft, double dead_load_kpa, double chandelier_kg) {
    PraBbClgJstState out;
    double L_m = (joist_span_ft < 2.0 ? 2.0 : joist_span_ft) * 0.3048;
    double w = dead_load_kpa < 0.1 ? 0.1 : dead_load_kpa;
    double mass = chandelier_kg < 0.0 ? 0.0 : chandelier_kg;
    out.midspan_moment_knm = (w * L_m * L_m) / 8.0 + (mass * 9.80665 * L_m) / 4000.0;
    out.anchor_safety_ratio = PRA_BB_CLG_MAX_ANCHOR_KG / (mass + 1.0);
    out.joist_structurally_ok = (out.anchor_safety_ratio >= 1.2) && (out.midspan_moment_knm < 45.0);
    return out;
}

bool pra_bb_clg_jst_verify_invariants(void) {
    PraBbClgJstState p = pra_bb_clg_jst_eval(16.0, 1.5, 25.0);
    return p.joist_structurally_ok && p.anchor_safety_ratio > 2.5;
}
