/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "surface_impedance_and_floor_tile_physics.h"

#include <math.h>

PraBbFlrState pra_bb_flr_eval(double density_kg_m3, double wavespeed_mps, double surface_mu) {
    PraBbFlrState out;
    double rho = density_kg_m3 < 50.0 ? 50.0 : density_kg_m3;
    double c = wavespeed_mps < 80.0 ? 80.0 : wavespeed_mps;
    double z_floor = rho * c;
    double sum_z = PRA_BB_FLR_PAW_Z + z_floor;
    out.transmission_t = (4.0 * PRA_BB_FLR_PAW_Z * z_floor) / (sum_z * sum_z);
    double mu = surface_mu < 0.05 ? 0.05 : surface_mu;
    out.slip_margin = mu / PRA_BB_FLR_CERAMIC_MU;
    out.footing_stable = (out.slip_margin >= 0.65) && (out.transmission_t > 0.01);
    return out;
}

bool pra_bb_flr_verify_invariants(void) {
    PraBbFlrState p = pra_bb_flr_eval(2400.0, 5100.0, 0.60);
    return p.footing_stable && p.transmission_t > 0.25 && p.slip_margin > 1.2;
}
