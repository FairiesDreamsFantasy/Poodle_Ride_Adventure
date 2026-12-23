/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_OBS_LATTICE_H
#define PRA_BB_OBS_LATTICE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_OBS_HEDGE_STEP1_FT 328.0
#define PRA_BB_OBS_CAVE_STEP_FT 2624.0
#define PRA_BB_OBS_BEEP_NEAR_FT 100.0

typedef struct PraBbObsLatState {
    double dist_to_obs_ft;
    double beep_interval_ms;
    bool in_alert_zone;
} PraBbObsLatState;

PraBbObsLatState pra_bb_obs_lat_eval(double current_dist_ft, double next_obs_dist_ft, double course_len_ft);
bool pra_bb_obs_lat_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_OBS_LATTICE_H */
