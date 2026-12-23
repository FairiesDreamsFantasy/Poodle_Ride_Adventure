/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_CLG_BAFFLE_H
#define PRA_BB_CLG_BAFFLE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_CLG_PANELS_X 6.0
#define PRA_BB_CLG_PANELS_Y 6.0
#define PRA_BB_CLG_BAFFLE_NRC 0.85

typedef struct PraBbClgBafState {
    double effective_sabins;
    double medallion_pulse_01;
    bool acoustic_damped_ok;
} PraBbClgBafState;

PraBbClgBafState pra_bb_clg_baf_eval(double room_area_ft2, double baffle_coverage_01, double time_sec);
bool pra_bb_clg_baf_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_CLG_BAFFLE_H */
