/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_CLIMATE_H
#define PRA_BB_WLD_CLIMATE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_SOLAR_CONST 1361.0
#define PRA_BB_WLD_NIGHT_START_H 16.0
#define PRA_BB_WLD_NIGHT_END_H 3.0

typedef struct PraBbWldClmState {
    double direct_irradiance_wm2;
    double blue_light_scale_01;
    bool night_wellness_active;
} PraBbWldClmState;

PraBbWldClmState pra_bb_wld_clm_eval(double hour_0_24, double cloud_cover_01, double air_mass);
bool pra_bb_wld_clm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_CLIMATE_H */
