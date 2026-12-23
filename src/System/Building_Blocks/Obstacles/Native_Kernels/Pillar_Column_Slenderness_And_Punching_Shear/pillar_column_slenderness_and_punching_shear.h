/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_OBS_PILLAR_H
#define PRA_BB_OBS_PILLAR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_OBS_PI_SQ 9.8696044
#define PRA_BB_OBS_PUNCH_LIMIT_MPA 1.65
#define PRA_BB_OBS_MIN_CLEAR_FT 12.0

typedef struct PraBbObsPilState {
    double euler_crit_kn;
    double slenderness_ratio;
    bool column_safe;
} PraBbObsPilState;

PraBbObsPilState pra_bb_obs_pil_eval(double col_height_ft, double col_radius_ft, double axial_load_kn);
bool pra_bb_obs_pil_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_OBS_PILLAR_H */
