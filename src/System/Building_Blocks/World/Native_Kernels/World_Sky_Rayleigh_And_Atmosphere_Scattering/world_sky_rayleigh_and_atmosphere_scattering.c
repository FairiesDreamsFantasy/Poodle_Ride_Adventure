/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_sky_rayleigh_and_atmosphere_scattering.h"

#include <math.h>

PraBbWldSkyState pra_bb_wld_sky_eval(double altitude_m, double wavelength_nm, double sun_elev_deg) {
    PraBbWldSkyState out;
    double alt = altitude_m < 0.0 ? 0.0 : altitude_m;
    double lam = wavelength_nm < 380.0 ? 380.0 : wavelength_nm;
    out.pressure_ratio = exp(-alt / PRA_BB_WLD_SCALE_H_M);
    out.rel_rayleigh_scatter = pow(550.0 / lam, 4.0) * out.pressure_ratio;
    out.daylight_sky_valid = (sun_elev_deg > 0.0) && (out.pressure_ratio > 0.05);
    return out;
}

bool pra_bb_wld_sky_verify_invariants(void) {
    PraBbWldSkyState p = pra_bb_wld_sky_eval(100.0, 450.0, 42.0);
    return p.daylight_sky_valid && p.rel_rayleigh_scatter > 2.0;
}
