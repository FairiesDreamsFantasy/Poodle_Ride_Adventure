/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_climate_and_circadian_night_radiation.h"

#include <math.h>

PraBbWldClmState pra_bb_wld_clm_eval(double hour_0_24, double cloud_cover_01, double air_mass) {
    PraBbWldClmState out;
    double hr = fmod(hour_0_24 < 0.0 ? hour_0_24 + 24.0 : hour_0_24, 24.0);
    bool night = (hr >= PRA_BB_WLD_NIGHT_START_H) || (hr < PRA_BB_WLD_NIGHT_END_H);
    out.night_wellness_active = night;
    double cc = cloud_cover_01 < 0.0 ? 0.0 : (cloud_cover_01 > 1.0 ? 1.0 : cloud_cover_01);
    double am = air_mass < 1.0 ? 1.0 : air_mass;
    out.direct_irradiance_wm2 = PRA_BB_WLD_SOLAR_CONST * exp(-0.14 * am) * (1.0 - 0.75 * pow(cc, 3.4));
    out.blue_light_scale_01 = night ? 0.35 : 1.0;
    return out;
}

bool pra_bb_wld_clm_verify_invariants(void) {
    PraBbWldClmState p = pra_bb_wld_clm_eval(20.0, 0.2, 1.5);
    return p.night_wellness_active && p.blue_light_scale_01 < 0.5;
}
