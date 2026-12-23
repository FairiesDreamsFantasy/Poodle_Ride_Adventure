/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_SKY_H
#define PRA_BB_WLD_SKY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_SCALE_H_M 8500.0
#define PRA_BB_WLD_BLUE_NM 450.0
#define PRA_BB_WLD_RED_NM 650.0

typedef struct PraBbWldSkyState {
    double pressure_ratio;
    double rel_rayleigh_scatter;
    bool daylight_sky_valid;
} PraBbWldSkyState;

PraBbWldSkyState pra_bb_wld_sky_eval(double altitude_m, double wavelength_nm, double sun_elev_deg);
bool pra_bb_wld_sky_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_SKY_H */
