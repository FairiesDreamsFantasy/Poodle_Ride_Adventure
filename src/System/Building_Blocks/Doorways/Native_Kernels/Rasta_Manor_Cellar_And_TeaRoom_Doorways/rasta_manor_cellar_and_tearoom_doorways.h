/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_MANOR_DOORWAYS_H
#define PRA_BB_MANOR_DOORWAYS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_DWY_CELLAR_Y_FT 1320.0
#define PRA_BB_DWY_CELLAR_W_FT 16.0
#define PRA_BB_DWY_TEAROOM_MIN_FT 30.0

typedef struct PraBbDwyState {
    double cellar_portal_dist_ft;
    double passage_clearance_ft;
    bool portal_passable;
} PraBbDwyState;

PraBbDwyState pra_bb_dwy_eval(double player_x_ft, double player_y_ft, double threshold_w_ft);
bool pra_bb_dwy_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_MANOR_DOORWAYS_H */
