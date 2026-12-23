/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "pablo_bounds.h"

#include <math.h>

PraPabBoundsReport pra_pab_voxel_compute_bounds(double uniform_scale, double lintel_height_ft) {
    double s = fmax(0.1, uniform_scale);
    double total_h = (PRA_PAB_HAT_CENTER_Y_FT + PRA_PAB_HAT_HEIGHT_FT * 0.5) * s;
    double brim_d = (PRA_PAB_HAT_BRIM_RADIUS_FT * 2.0) * s;

    /* Volume of body [1,4,1] + romper [1.05,2,1.05] + boots [1.1,1,1.1] + hat frustum */
    double pi = 3.14159265358979323846;
    double r1 = 0.8 * s;
    double r2 = 1.2 * s;
    double hh = 0.5 * s;
    double hat_v = (pi * hh / 3.0) * (r1 * r1 + r1 * r2 + r2 * r2);
    double body_v = (4.0 + 1.05 * 2.0 * 1.05 + 1.1 * 1.0 * 1.1) * s * s * s;

    PraPabBoundsReport out;
    out.total_height_ft = total_h;
    out.max_brim_diameter_ft = brim_d;
    out.total_volume_ft3 = body_v + hat_v;
    out.center_of_mass_y_ft = 1.98 * s;
    out.fits_under_lintel = (total_h <= lintel_height_ft);
    return out;
}

bool pra_pab_voxel_verify_constants(void) {
    return fabs(PRA_PAB_BODY_HEIGHT_FT - 4.0) <= 1e-9
        && fabs(PRA_PAB_HAT_BRIM_RADIUS_FT - 1.2) <= 1e-9
        && (PRA_PAB_SKIN_COLOR_RGB == 0x8D5524U);
}
