/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_OBS_CLEAR_H
#define PRA_BB_OBS_CLEAR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_OBS_SPAWN_DEFAULT 0.0
#define PRA_BB_OBS_FORGIVING_RANGE_FT 10.0
#define PRA_BB_OBS_TEAROOM_Y_FT 200.0

typedef struct PraBbObsClrState {
    double dist_delta_ft;
    double clearance_margin_ft;
    bool path_collision_free;
} PraBbObsClrState;

PraBbObsClrState pra_bb_obs_clr_eval(double player_dist_ft, double obstacle_dist_ft, double is_jumping_01);
bool pra_bb_obs_clr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_OBS_CLEAR_H */
