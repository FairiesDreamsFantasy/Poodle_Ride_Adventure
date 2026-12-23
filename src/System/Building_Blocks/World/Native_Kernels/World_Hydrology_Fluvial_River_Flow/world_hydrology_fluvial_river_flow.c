/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_hydrology_fluvial_river_flow.h"

#include <math.h>

PraBbWldHydState pra_bb_wld_hyd_eval(double hyd_radius_m, double channel_slope, double channel_area_m2) {
    PraBbWldHydState out;
    double R = hyd_radius_m < 0.05 ? 0.05 : hyd_radius_m;
    double S = channel_slope < 1e-5 ? 1e-5 : channel_slope;
    double A = channel_area_m2 < 0.1 ? 0.1 : channel_area_m2;
    out.velocity_mps = (1.0 / PRA_BB_WLD_MANNING_N) * pow(R, 2.0 / 3.0) * sqrt(S);
    out.discharge_m3s = out.velocity_mps * A;
    double fr = out.velocity_mps / sqrt(PRA_BB_WLD_GRAVITY * R);
    out.subcritical_froude_ok = fr < 1.0;
    return out;
}

bool pra_bb_wld_hyd_verify_invariants(void) {
    PraBbWldHydState p = pra_bb_wld_hyd_eval(1.2, 0.001, 24.0);
    return p.subcritical_froude_ok && p.discharge_m3s > 10.0;
}
