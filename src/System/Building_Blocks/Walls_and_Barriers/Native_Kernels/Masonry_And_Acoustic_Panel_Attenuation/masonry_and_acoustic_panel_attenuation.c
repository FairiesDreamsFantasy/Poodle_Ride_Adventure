/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "masonry_and_acoustic_panel_attenuation.h"

#include <math.h>

PraBbWalState pra_bb_wal_eval(double surface_mass_kg_m2, double freq_hz, double foam_depth_ft) {
    PraBbWalState out;
    double m = surface_mass_kg_m2 < 1.0 ? 1.0 : surface_mass_kg_m2;
    double f = freq_hz < 50.0 ? 50.0 : freq_hz;
    double fd = foam_depth_ft < 0.0 ? 0.0 : foam_depth_ft;
    out.stl_db = 20.0 * log10(m * f) - PRA_BB_WAL_REF_OFFSET;
    if (out.stl_db < 3.0) out.stl_db = 3.0;
    out.echo_reduction_db = fd > 0.05 ? (PRA_BB_WAL_FOAM_BONUS_DB * (1.0 - exp(-fd * 4.0))) : 0.0;
    out.barrier_effective = (out.stl_db + out.echo_reduction_db) >= 18.0;
    return out;
}

bool pra_bb_wal_verify_invariants(void) {
    PraBbWalState p = pra_bb_wal_eval(45.0, 1000.0, 0.3);
    return p.barrier_effective && p.stl_db > 35.0 && p.echo_reduction_db > 3.0;
}
