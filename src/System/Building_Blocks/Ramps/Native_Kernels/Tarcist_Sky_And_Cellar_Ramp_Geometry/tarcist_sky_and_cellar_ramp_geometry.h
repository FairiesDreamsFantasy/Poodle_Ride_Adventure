/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_TARCIST_RAMPS_H
#define PRA_BB_TARCIST_RAMPS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_RMP_SKY_WIDTH_FT 19.5
#define PRA_BB_RMP_SKY_DEPTH_FT 60.0
#define PRA_BB_RMP_CELLAR_DEPTH_FT 50.0

typedef struct PraBbRmpState {
    double slope_deg;
    double grade_ratio;
    bool within_19_5ft_lane;
} PraBbRmpState;

PraBbRmpState pra_bb_rmp_eval(double pos_x_ft, double rise_ft, double run_ft);
bool pra_bb_rmp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_TARCIST_RAMPS_H */
