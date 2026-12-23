/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_LP_CARDS_H
#define PRA_REG_LP_CARDS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_LPC_BP (600.0)
#define PRA_REG_LPC_COLS (3.0)
#define PRA_REG_LPC_OK (1.0)

typedef struct PraRegLpCrdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegLpCrdMetrics;

PraRegLpCrdMetrics pra_reg_lp_crd_evaluate(double alpha, double beta, double gamma);
double pra_reg_lp_crd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_lp_crd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_LP_CARDS_H */
