/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_BRICK_BOND_H
#define PRA_BB_BRICK_BOND_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_BRK_LEN_FT 0.50
#define PRA_BB_BRK_H_FT 0.20
#define PRA_BB_BRK_LAP_RATIO 0.50

typedef struct PraBbBrkState {
    double brick_count_est;
    double bond_interlock_idx;
    bool course_aligned;
} PraBbBrkState;

PraBbBrkState pra_bb_brk_eval(double wall_span_ft, double wall_height_ft, double mortar_thickness_ft);
bool pra_bb_brk_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_BRICK_BOND_H */
