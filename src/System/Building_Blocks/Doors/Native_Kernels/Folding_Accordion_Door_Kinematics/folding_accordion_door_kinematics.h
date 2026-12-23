/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_DOR_FOLD_H
#define PRA_BB_DOR_FOLD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_DOR_PANEL_COUNT 6.0
#define PRA_BB_DOR_PANEL_THICK 0.18
#define PRA_BB_DOR_MAX_STACK_FT 1.8

typedef struct PraBbDorFldState {
    double stack_thickness_ft;
    double clear_walk_ft;
    bool accordion_clear_ok;
} PraBbDorFldState;

PraBbDorFldState pra_bb_dor_fld_eval(double total_span_ft, double fold_fraction_01, double panel_count);
bool pra_bb_dor_fld_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_DOR_FOLD_H */
