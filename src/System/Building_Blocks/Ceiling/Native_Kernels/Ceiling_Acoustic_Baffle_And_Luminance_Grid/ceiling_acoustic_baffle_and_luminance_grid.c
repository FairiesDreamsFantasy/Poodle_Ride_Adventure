/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "ceiling_acoustic_baffle_and_luminance_grid.h"

#include <math.h>

PraBbClgBafState pra_bb_clg_baf_eval(double room_area_ft2, double baffle_coverage_01, double time_sec) {
    PraBbClgBafState out;
    double cov = baffle_coverage_01 < 0.0 ? 0.0 : (baffle_coverage_01 > 1.0 ? 1.0 : baffle_coverage_01);
    double area = room_area_ft2 < 10.0 ? 10.0 : room_area_ft2;
    out.effective_sabins = area * cov * PRA_BB_CLG_BAFFLE_NRC;
    out.medallion_pulse_01 = 0.92 + 0.08 * sin(time_sec * 1.2);
    out.acoustic_damped_ok = out.effective_sabins > 10.0 && out.medallion_pulse_01 >= 0.80;
    return out;
}

bool pra_bb_clg_baf_verify_invariants(void) {
    PraBbClgBafState p = pra_bb_clg_baf_eval(400.0, 0.60, 1.0);
    return p.acoustic_damped_ok && p.effective_sabins > 150.0;
}
