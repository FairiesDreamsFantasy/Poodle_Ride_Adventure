/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_PERIMETER_WALKWAY_H
#define PRA_BB_PERIMETER_WALKWAY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_PWK_GUARD_MIN_FT 3.5
#define PRA_BB_PWK_LIVE_LOAD_KPA 4.8
#define PRA_BB_PWK_SAFE_FACTOR 1.75

typedef struct PraBbPwkState {
    double root_moment_knm;
    double tip_deflection_mm;
    bool walkway_safe;
} PraBbPwkState;

PraBbPwkState pra_bb_pwk_eval(double cantilever_ft, double slab_thick_ft, double rider_load_kg);
bool pra_bb_pwk_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_PERIMETER_WALKWAY_H */
