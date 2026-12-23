/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_HYDRO_H
#define PRA_BB_WLD_HYDRO_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_MANNING_N 0.035
#define PRA_BB_WLD_GRAVITY 9.80665
#define PRA_BB_WLD_BRIDGE_CLEAR_FT 12.0

typedef struct PraBbWldHydState {
    double velocity_mps;
    double discharge_m3s;
    bool subcritical_froude_ok;
} PraBbWldHydState;

PraBbWldHydState pra_bb_wld_hyd_eval(double hyd_radius_m, double channel_slope, double channel_area_m2);
bool pra_bb_wld_hyd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_HYDRO_H */
