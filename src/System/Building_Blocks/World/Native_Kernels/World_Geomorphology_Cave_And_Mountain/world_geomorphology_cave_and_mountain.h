/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_GEOMORPH_H
#define PRA_BB_WLD_GEOMORPH_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_TALUS_DEG 34.0
#define PRA_BB_WLD_STEFAN_BOLTZ 5.670374e-8
#define PRA_BB_WLD_CAVE_ALPHA 0.18

typedef struct PraBbWldGeoState {
    double slope_stability_sf;
    double cave_rt60_s;
    bool slope_stable;
} PraBbWldGeoState;

PraBbWldGeoState pra_bb_wld_geo_eval(double slope_deg, double cavern_vol_m3, double cavern_surf_m2);
bool pra_bb_wld_geo_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_GEOMORPH_H */
