/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_FLOORING_IMPEDANCE_H
#define PRA_BB_FLOORING_IMPEDANCE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_FLR_PAW_Z 1.48e6
#define PRA_BB_FLR_CERAMIC_MU 0.42
#define PRA_BB_FLR_CARPET_ALPHA 0.55

typedef struct PraBbFlrState {
    double transmission_t;
    double slip_margin;
    bool footing_stable;
} PraBbFlrState;

PraBbFlrState pra_bb_flr_eval(double density_kg_m3, double wavespeed_mps, double surface_mu);
bool pra_bb_flr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_FLOORING_IMPEDANCE_H */
