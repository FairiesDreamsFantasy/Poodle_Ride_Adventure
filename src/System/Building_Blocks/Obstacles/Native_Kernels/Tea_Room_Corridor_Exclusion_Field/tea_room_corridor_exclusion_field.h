/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_OBS_TEAROOM_H
#define PRA_BB_OBS_TEAROOM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_OBS_CORRIDOR_Y 200.0
#define PRA_BB_OBS_MIN_TABLE_GAP 24.0
#define PRA_BB_OBS_DOOR_MIN_W 30.0

typedef struct PraBbObsTeaState {
    double corridor_margin_ft;
    double door_margin_ft;
    bool tearoom_passable;
} PraBbObsTeaState;

PraBbObsTeaState pra_bb_obs_tea_eval(double table_y_ft, double table_radius_ft, double door_width_ft);
bool pra_bb_obs_tea_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_OBS_TEAROOM_H */
