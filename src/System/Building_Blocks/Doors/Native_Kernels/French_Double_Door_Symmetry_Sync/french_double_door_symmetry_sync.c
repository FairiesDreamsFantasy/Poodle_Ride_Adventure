/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "french_double_door_symmetry_sync.h"

#include <math.h>

PraBbDorFrnState pra_bb_dor_frn_eval(double left_angle_deg, double right_angle_deg, double bay_width_ft) {
    PraBbDorFrnState out;
    out.sync_error_deg = fabs(left_angle_deg - right_angle_deg);
    double avg_rad = 0.5 * (left_angle_deg + right_angle_deg) * (3.14159265358979323846 / 180.0);
    if (avg_rad > 1.5707963) avg_rad = 1.5707963;
    out.effective_aperture_ft = (bay_width_ft < 4.0 ? 4.0 : bay_width_ft) * sin(avg_rad);
    out.leaves_synchronized = out.sync_error_deg <= PRA_BB_DOR_SYNC_TOL_DEG && out.effective_aperture_ft > 3.5;
    return out;
}

bool pra_bb_dor_frn_verify_invariants(void) {
    PraBbDorFrnState p = pra_bb_dor_frn_eval(90.0, 90.0, 8.0);
    return p.leaves_synchronized && fabs(p.effective_aperture_ft - 8.0) < 1e-4;
}
