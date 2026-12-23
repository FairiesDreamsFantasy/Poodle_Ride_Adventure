/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_PY_SCIPY_BRIDGE_H
#define PRA_BB_PY_SCIPY_BRIDGE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_PYB_TOL 1e-9
#define PRA_BB_PYB_COND_MAX 1e6
#define PRA_BB_PYB_RELAX 1.25

typedef struct PraBbPybState {
    double det_value;
    double frobenius_norm;
    bool spd_invertible;
} PraBbPybState;

PraBbPybState pra_bb_pyb_eval(double k11, double k12, double k22);
bool pra_bb_pyb_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_PY_SCIPY_BRIDGE_H */
