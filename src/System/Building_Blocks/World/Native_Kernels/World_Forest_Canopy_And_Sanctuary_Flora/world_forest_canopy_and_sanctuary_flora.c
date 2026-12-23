/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_forest_canopy_and_sanctuary_flora.h"

#include <math.h>

PraBbWldCanState pra_bb_wld_can_eval(double leaf_area_idx, double incident_par, double soil_moisture_01) {
    PraBbWldCanState out;
    double lai = leaf_area_idx < 0.0 ? 0.0 : leaf_area_idx;
    double sm = soil_moisture_01 < 0.0 ? 0.0 : (soil_moisture_01 > 1.0 ? 1.0 : soil_moisture_01);
    out.canopy_transmitted_par = (incident_par < 0.0 ? 0.0 : incident_par) * exp(-PRA_BB_WLD_LEAF_K * lai);
    out.evap_index_01 = sm * (1.0 - exp(-0.7 * lai));
    out.flora_thriving = (sm >= 0.25) && (out.canopy_transmitted_par > 5.0);
    return out;
}

bool pra_bb_wld_can_verify_invariants(void) {
    PraBbWldCanState p = pra_bb_wld_can_eval(3.0, 800.0, 0.55);
    return p.flora_thriving && p.canopy_transmitted_par > 100.0;
}
