/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "door_frame_jamb_load_analysis.h"

#include <math.h>

PraBbDfrState pra_bb_dfr_eval(double opening_width_ft, double header_load_kn, double jamb_modulus_gpa) {
    PraBbDfrState out;
    double w = opening_width_ft < 2.0 ? 2.0 : opening_width_ft;
    double q = header_load_kn < 0.1 ? 0.1 : header_load_kn;
    double e_gpa = jamb_modulus_gpa < 1.0 ? 1.0 : jamb_modulus_gpa;
    double span_m = w * 0.3048;
    out.midspan_deflection_mm = ((q * pow(span_m, 3.0)) / (48.0 * e_gpa * 1.2e-4)) * 1000.0;
    out.jamb_bearing_kpa = (q * 0.5) / 0.04;
    out.deflection_safe = out.midspan_deflection_mm <= ((span_m * 1000.0) / PRA_BB_DFR_ALLOW_DEF_RATIO);
    return out;
}

bool pra_bb_dfr_verify_invariants(void) {
    PraBbDfrState p = pra_bb_dfr_eval(16.0, 12.0, 20.0);
    return p.jamb_bearing_kpa > 100.0 && fabs(PRA_BB_DFR_FRAME_W_FT - 20.0) < 1e-9;
}
