/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_ACC_H
#define PRA_ITM_ACC_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_ACC_ALPHA_CONST (1.04)
#define PRA_ITM_ACC_BETA_CONST (2.2)
#define PRA_ITM_ACC_GAMMA_CONST (4.5)

typedef struct PraItmAccMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmAccMetrics;

PraItmAccMetrics pra_itm_acc_evaluate(double alpha, double beta, double gamma);
double pra_itm_acc_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_acc_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_ACC_H */
