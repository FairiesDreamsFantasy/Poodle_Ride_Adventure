/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_LP_TOUCH_H
#define PRA_REG_LP_TOUCH_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_LPT_MOB (1.0)
#define PRA_REG_LPT_MINH (44.0)
#define PRA_REG_LPT_OK (1.0)

typedef struct PraRegLpTchMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegLpTchMetrics;

PraRegLpTchMetrics pra_reg_lp_tch_evaluate(double alpha, double beta, double gamma);
double pra_reg_lp_tch_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_lp_tch_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_LP_TOUCH_H */
