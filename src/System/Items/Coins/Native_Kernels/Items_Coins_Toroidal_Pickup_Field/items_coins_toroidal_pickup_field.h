/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_CON_H
#define PRA_ITM_CON_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_CON_ALPHA_CONST (5.0)
#define PRA_ITM_CON_BETA_CONST (2.0)
#define PRA_ITM_CON_GAMMA_CONST (12.0)

typedef struct PraItmConMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmConMetrics;

PraItmConMetrics pra_itm_con_evaluate(double alpha, double beta, double gamma);
double pra_itm_con_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_con_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_CON_H */
