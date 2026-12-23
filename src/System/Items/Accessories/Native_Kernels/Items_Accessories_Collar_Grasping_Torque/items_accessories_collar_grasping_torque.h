/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_CLG_H
#define PRA_ITM_CLG_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_CLG_ALPHA_CONST (1.04)
#define PRA_ITM_CLG_BETA_CONST (1.05)
#define PRA_ITM_CLG_GAMMA_CONST (45.0)

typedef struct PraItmClgMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmClgMetrics;

PraItmClgMetrics pra_itm_clg_evaluate(double alpha, double beta, double gamma);
double pra_itm_clg_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_clg_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_CLG_H */
