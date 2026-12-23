/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_urban_infrastructure_and_civic_topology.h"

#include <math.h>

PraBbWldUrbState pra_bb_wld_urb_eval(double block_width_ft, double sidewalk_w_ft, double pedestrian_count) {
    PraBbWldUrbState out;
    double bw = block_width_ft < 20.0 ? 20.0 : block_width_ft;
    double sw = sidewalk_w_ft < 2.0 ? 2.0 : sidewalk_w_ft;
    out.block_perimeter_ft = 4.0 * bw;
    out.ped_density_per_ft2 = (pedestrian_count < 0.0 ? 0.0 : pedestrian_count) / (out.block_perimeter_ft * sw);
    out.civic_walkable = (sw >= PRA_BB_WLD_SIDEWALK_MIN_FT) && (out.ped_density_per_ft2 < 0.25);
    return out;
}

bool pra_bb_wld_urb_verify_invariants(void) {
    PraBbWldUrbState p = pra_bb_wld_urb_eval(400.0, 10.0, 80.0);
    return p.civic_walkable && fabs(p.block_perimeter_ft - 1600.0) < 1e-6;
}
