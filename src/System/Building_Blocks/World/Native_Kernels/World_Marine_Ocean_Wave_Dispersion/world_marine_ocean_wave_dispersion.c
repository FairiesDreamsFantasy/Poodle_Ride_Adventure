/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_marine_ocean_wave_dispersion.h"

#include <math.h>

PraBbWldOcnState pra_bb_wld_ocn_eval(double wavelength_m, double water_depth_m, double wave_height_m) {
    PraBbWldOcnState out;
    double L = wavelength_m < 0.5 ? 0.5 : wavelength_m;
    double d = water_depth_m < 0.1 ? 0.1 : water_depth_m;
    double k = (2.0 * 3.14159265358979323846) / L;
    double kd = k * d;
    out.phase_speed_mps = sqrt((PRA_BB_WLD_G / k) * tanh(kd));
    double h_w = wave_height_m < 0.0 ? 0.0 : wave_height_m;
    out.bottom_pressure_kpa = PRA_BB_WLD_ATM_KPA + (PRA_BB_WLD_SEAWATER_RHO * PRA_BB_WLD_G * (d + 0.5 * h_w)) / 1000.0;
    out.deep_water_regime = (d / L) >= 0.5;
    return out;
}

bool pra_bb_wld_ocn_verify_invariants(void) {
    PraBbWldOcnState p = pra_bb_wld_ocn_eval(20.0, 15.0, 1.2);
    return p.deep_water_regime && p.phase_speed_mps > 5.0;
}
