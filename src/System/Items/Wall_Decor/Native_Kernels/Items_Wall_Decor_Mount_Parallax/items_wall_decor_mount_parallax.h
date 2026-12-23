/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_WDR_H
#define PRA_ITM_WDR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_WDR_ALPHA_CONST (2.5)
#define PRA_ITM_WDR_BETA_CONST (1.25)
#define PRA_ITM_WDR_GAMMA_CONST (4.0)

typedef struct PraItmWdrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmWdrMetrics;

PraItmWdrMetrics pra_itm_wdr_evaluate(double alpha, double beta, double gamma);
double pra_itm_wdr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_wdr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_WDR_H */
