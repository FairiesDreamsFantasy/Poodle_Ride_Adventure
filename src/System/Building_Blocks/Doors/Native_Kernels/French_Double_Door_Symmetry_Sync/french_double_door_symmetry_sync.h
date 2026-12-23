/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_DOR_FRENCH_H
#define PRA_BB_DOR_FRENCH_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_DOR_GLASS_PANE_W 1.8
#define PRA_BB_DOR_SYNC_TOL_DEG 1.5
#define PRA_BB_DOR_WIND_LOAD_KPA 0.75

typedef struct PraBbDorFrnState {
    double sync_error_deg;
    double effective_aperture_ft;
    bool leaves_synchronized;
} PraBbDorFrnState;

PraBbDorFrnState pra_bb_dor_frn_eval(double left_angle_deg, double right_angle_deg, double bay_width_ft);
bool pra_bb_dor_frn_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_DOR_FRENCH_H */
