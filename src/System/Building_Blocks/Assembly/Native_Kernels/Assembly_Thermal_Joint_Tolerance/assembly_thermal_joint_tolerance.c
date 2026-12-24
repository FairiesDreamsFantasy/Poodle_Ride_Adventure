/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "assembly_thermal_joint_tolerance.h"

#include <math.h>

PraBbAsmtState pra_bb_asmt_eval(double span_ft, double delta_temp_f, double joint_spacing_ft) {
    PraBbAsmtState out;
    double L_mm = (span_ft < 1.0 ? 1.0 : span_ft) * 304.8;
    double dT_c = delta_temp_f * (5.0 / 9.0);
    out.thermal_strain_mm = fabs(L_mm * PRA_BB_ASMT_ALPHA_MORTAR * dT_c);
    double max_gap_mm = PRA_BB_ASMT_MAX_GAP_IN * 25.4;
    out.gap_margin_ratio = max_gap_mm / (out.thermal_strain_mm + 1e-6);
    out.joint_within_tolerance = (joint_spacing_ft <= 60.0) && (out.gap_margin_ratio >= 1.25);
    return out;
}

bool pra_bb_asmt_verify_invariants(void) {
    PraBbAsmtState p = pra_bb_asmt_eval(40.0, 65.0, 40.0);
    return p.joint_within_tolerance && p.thermal_strain_mm > 1.0;
}
