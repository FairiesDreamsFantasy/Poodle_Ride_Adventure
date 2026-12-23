/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_STAIR_ERGONOMICS_H
#define PRA_BB_STAIR_ERGONOMICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_STR_BLONDEL_MIN_IN 24.0
#define PRA_BB_STR_BLONDEL_MAX_IN 25.5
#define PRA_BB_STR_MAX_PITCH_DEG 38.0

typedef struct PraBbStrState {
    double blondel_sum_in;
    double pitch_deg;
    bool ergonomic_compliant;
} PraBbStrState;

PraBbStrState pra_bb_str_eval(double riser_in, double tread_in, double stair_width_ft);
bool pra_bb_str_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_STAIR_ERGONOMICS_H */
