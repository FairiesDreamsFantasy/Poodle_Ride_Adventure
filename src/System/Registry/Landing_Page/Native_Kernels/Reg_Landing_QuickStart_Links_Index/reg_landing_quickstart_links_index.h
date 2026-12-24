/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_LP_QUICK_H
#define PRA_REG_LP_QUICK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_LPQ_BTNS (6.0)
#define PRA_REG_LPQ_MINH (44.0)
#define PRA_REG_LPQ_OK (1.0)

typedef struct PraRegLpQksMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegLpQksMetrics;

PraRegLpQksMetrics pra_reg_lp_qks_evaluate(double alpha, double beta, double gamma);
double pra_reg_lp_qks_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_lp_qks_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_LP_QUICK_H */
