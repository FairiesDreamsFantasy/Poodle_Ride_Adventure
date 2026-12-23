/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_WLD_URBAN_H
#define PRA_BB_WLD_URBAN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_WLD_SIDEWALK_MIN_FT 8.0
#define PRA_BB_WLD_CROSSWALK_FT 24.0
#define PRA_BB_WLD_MANOR_BLOCK_FT 400.0

typedef struct PraBbWldUrbState {
    double block_perimeter_ft;
    double ped_density_per_ft2;
    bool civic_walkable;
} PraBbWldUrbState;

PraBbWldUrbState pra_bb_wld_urb_eval(double block_width_ft, double sidewalk_w_ft, double pedestrian_count);
bool pra_bb_wld_urb_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_WLD_URBAN_H */
