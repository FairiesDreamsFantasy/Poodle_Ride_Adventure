/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_WCH_H
#define PRA_ITM_WCH_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_WCH_ALPHA_CONST (440.0)
#define PRA_ITM_WCH_BETA_CONST (1.5)
#define PRA_ITM_WCH_GAMMA_CONST (8.0)

typedef struct PraItmWchMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmWchMetrics;

PraItmWchMetrics pra_itm_wch_evaluate(double alpha, double beta, double gamma);
double pra_itm_wch_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_wch_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_WCH_H */
