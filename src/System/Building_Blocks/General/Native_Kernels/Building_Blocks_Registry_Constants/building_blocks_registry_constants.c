/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "building_blocks_registry_constants.h"

#include <math.h>

PraBbGenState pra_bb_gen_eval(double width_ft, double height_ft, double depth_ft) {
    PraBbGenState out;
    double w = width_ft < 0.0 ? 0.0 : width_ft;
    double h = height_ft < 0.0 ? 0.0 : height_ft;
    double d = depth_ft < 0.0 ? 0.0 : depth_ft;
    out.volume_ft3 = w * h * d;
    out.surface_area_ft2 = 2.0 * (w * h + w * d + h * d);
    out.dimensions_valid = (w > 0.0) && (h > 0.0) && (d > 0.0);
    return out;
}

bool pra_bb_gen_verify_invariants(void) {
    PraBbGenState p = pra_bb_gen_eval(4.0, 8.0, 0.2);
    return p.dimensions_valid && fabs(p.volume_ft3 - 6.4) < 1e-6;
}
