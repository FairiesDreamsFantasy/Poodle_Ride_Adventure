/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_CANOPY_H
#define PRA_BB_WLD_CANOPY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_LEAF_K 0.58
#define PRA_BB_WLD_SANCTUARY_GLOW 0.82
#define PRA_BB_WLD_ALBEDO_GRASS 0.24

typedef struct PraBbWldCanState {
    double canopy_transmitted_par;
    double evap_index_01;
    bool flora_thriving;
} PraBbWldCanState;

PraBbWldCanState pra_bb_wld_can_eval(double leaf_area_idx, double incident_par, double soil_moisture_01);
bool pra_bb_wld_can_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_CANOPY_H */
