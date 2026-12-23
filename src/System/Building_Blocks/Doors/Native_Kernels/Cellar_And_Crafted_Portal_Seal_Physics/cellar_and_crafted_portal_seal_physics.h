/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_DOR_CELLAR_H
#define PRA_BB_DOR_CELLAR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_DOR_CELLAR_Y 1320.0
#define PRA_BB_DOR_CELLAR_H_FT 20.0
#define PRA_BB_DOR_CELLAR_W_FT 16.0

typedef struct PraBbDorCelState {
    double air_leak_cfm;
    double acoustic_seal_db;
    bool cellar_portal_sealed;
} PraBbDorCelState;

PraBbDorCelState pra_bb_dor_cel_eval(double gasket_comp_01, double pressure_diff_pa, double latch_engage_01);
bool pra_bb_dor_cel_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_DOR_CELLAR_H */
