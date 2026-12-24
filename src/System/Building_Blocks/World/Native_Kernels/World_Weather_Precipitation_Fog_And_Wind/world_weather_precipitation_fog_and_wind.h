/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_WEATHER_H
#define PRA_BB_WLD_WEATHER_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_FOG_COEFF 3.912
#define PRA_BB_WLD_RAIN_DRAG 0.45
#define PRA_BB_WLD_AIR_DENSITY 1.225

typedef struct PraBbWldWthState {
    double rain_speed_mps;
    double visibility_km;
    bool storm_advisory;
} PraBbWldWthState;

PraBbWldWthState pra_bb_wld_wth_eval(double drop_diam_mm, double extinction_km_inv, double wind_mph);
bool pra_bb_wld_wth_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_WEATHER_H */
