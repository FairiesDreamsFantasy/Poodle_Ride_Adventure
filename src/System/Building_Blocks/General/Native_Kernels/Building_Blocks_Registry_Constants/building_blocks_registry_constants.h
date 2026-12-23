/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_GENERAL_CONSTANTS_H
#define PRA_BB_GENERAL_CONSTANTS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_GEN_GLASS_UNIT_FT 1.0
#define PRA_BB_GEN_BRASS_BAR_H_FT 10.0
#define PRA_BB_GEN_MARBLE_TILE_FT 4.0

typedef struct PraBbGenState {
    double volume_ft3;
    double surface_area_ft2;
    bool dimensions_valid;
} PraBbGenState;

PraBbGenState pra_bb_gen_eval(double width_ft, double height_ft, double depth_ft);
bool pra_bb_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_GENERAL_CONSTANTS_H */
