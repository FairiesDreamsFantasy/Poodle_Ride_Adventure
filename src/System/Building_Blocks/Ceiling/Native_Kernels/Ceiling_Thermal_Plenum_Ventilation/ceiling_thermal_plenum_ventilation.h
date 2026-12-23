/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_CLG_PLENUM_H
#define PRA_BB_CLG_PLENUM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_CLG_MIN_ACH 4.0
#define PRA_BB_CLG_SPEC_HEAT 1.005
#define PRA_BB_CLG_AIR_RHO 1.204

typedef struct PraBbClgPlnState {
    double air_changes_hr;
    double temp_rise_c;
    bool plenum_cooled_ok;
} PraBbClgPlnState;

PraBbClgPlnState pra_bb_clg_pln_eval(double volume_m3, double flow_m3_per_hr, double solar_gain_kw);
bool pra_bb_clg_pln_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_CLG_PLENUM_H */
