/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_BB_SURF32_H
#define PRA_REG_BB_SURF32_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_BB_CNT (32.0)
#define PRA_REG_BB_ZPAW (1.48e6)
#define PRA_REG_BB_OK (1.0)

typedef struct PraRegBb32Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegBb32Metrics;

PraRegBb32Metrics pra_reg_bb_32_evaluate(double alpha, double beta, double gamma);
double pra_reg_bb_32_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_bb_32_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_BB_SURF32_H */
