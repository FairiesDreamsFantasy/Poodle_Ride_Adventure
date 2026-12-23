/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "world_weather_precipitation_fog_and_wind.h"

#include <math.h>

PraBbWldWthState pra_bb_wld_wth_eval(double drop_diam_mm, double extinction_km_inv, double wind_mph) {
    PraBbWldWthState out;
    double dm = drop_diam_mm < 0.2 ? 0.2 : drop_diam_mm;
    double sig = extinction_km_inv < 0.01 ? 0.01 : extinction_km_inv;
    out.rain_speed_mps = 3.78 * sqrt(dm);
    out.visibility_km = PRA_BB_WLD_FOG_COEFF / sig;
    out.storm_advisory = (wind_mph >= 25.0) || (out.visibility_km < 1.0);
    return out;
}

bool pra_bb_wld_wth_verify_invariants(void) {
    PraBbWldWthState p = pra_bb_wld_wth_eval(2.5, 0.5, 12.0);
    return !p.storm_advisory && p.rain_speed_mps > 5.5 && p.visibility_km > 7.0;
}
