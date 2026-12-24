/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_CLG_VAULT_H
#define PRA_BB_CLG_VAULT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_CLG_BASE_H_FT 10.0
#define PRA_BB_CLG_VAULT_RISE_FT 4.0
#define PRA_BB_CLG_COFFER_GRID 4.0

typedef struct PraBbClgVltState {
    double catenary_z_ft;
    double aspect_lux_factor;
    bool vault_clearance_ok;
} PraBbClgVltState;

PraBbClgVltState pra_bb_clg_vlt_eval(double norm_x_01, double vault_rise_ft, double panel_depth_ft);
bool pra_bb_clg_vlt_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_CLG_VAULT_H */
