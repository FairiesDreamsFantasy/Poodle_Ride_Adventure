/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "door_leaf_hinge_torque_and_clearance.h"

#include <math.h>

PraBbDorHngState pra_bb_dor_hng_eval(double leaf_width_ft, double open_angle_deg, double closer_damping) {
    PraBbDorHngState out;
    double w = leaf_width_ft < 2.0 ? 2.0 : leaf_width_ft;
    double ang_rad = (open_angle_deg < 0.0 ? 0.0 : (open_angle_deg > 180.0 ? 180.0 : open_angle_deg)) * (3.14159265358979323846 / 180.0);
    out.hinge_torque_nm = PRA_BB_DOR_SPRING_K * ang_rad + (closer_damping * 2.5);
    out.clear_opening_ft = w * sin(ang_rad > 1.5707963 ? 1.5707963 : ang_rad);
    out.swing_clearance_ok = (out.clear_opening_ft >= 2.8) && (out.hinge_torque_nm < 120.0);
    return out;
}

bool pra_bb_dor_hng_verify_invariants(void) {
    PraBbDorHngState p = pra_bb_dor_hng_eval(32.0, 90.0, 1.2);
    return p.swing_clearance_ok && fabs(p.clear_opening_ft - 32.0) < 1e-4;
}
