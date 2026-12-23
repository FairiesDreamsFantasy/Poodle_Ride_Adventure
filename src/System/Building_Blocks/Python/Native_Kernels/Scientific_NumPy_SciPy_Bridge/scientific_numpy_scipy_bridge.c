/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "scientific_numpy_scipy_bridge.h"

#include <math.h>

PraBbPybState pra_bb_pyb_eval(double k11, double k12, double k22) {
    PraBbPybState out;
    out.det_value = (k11 * k22) - (k12 * k12);
    out.frobenius_norm = sqrt(k11 * k11 + 2.0 * k12 * k12 + k22 * k22);
    out.spd_invertible = (k11 > PRA_BB_PYB_TOL) && (out.det_value > PRA_BB_PYB_TOL);
    return out;
}

bool pra_bb_pyb_verify_invariants(void) {
    PraBbPybState p = pra_bb_pyb_eval(10.0, 2.0, 8.0);
    return p.spd_invertible && fabs(p.det_value - 76.0) < 1e-6;
}
