/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_DOR_HINGE_H
#define PRA_BB_DOR_HINGE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_DOR_TEAROOM_MIN_FT 30.0
#define PRA_BB_DOR_TEAROOM_MAX_FT 40.0
#define PRA_BB_DOR_SPRING_K 18.5

typedef struct PraBbDorHngState {
    double hinge_torque_nm;
    double clear_opening_ft;
    bool swing_clearance_ok;
} PraBbDorHngState;

PraBbDorHngState pra_bb_dor_hng_eval(double leaf_width_ft, double open_angle_deg, double closer_damping);
bool pra_bb_dor_hng_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_DOR_HINGE_H */
