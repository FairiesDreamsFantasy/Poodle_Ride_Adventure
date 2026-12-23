/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_KIT_H
#define PRA_ITM_KIT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_KIT_ALPHA_CONST (3.0)
#define PRA_ITM_KIT_BETA_CONST (6.5)
#define PRA_ITM_KIT_GAMMA_CONST (9.0)

typedef struct PraItmKitMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmKitMetrics;

PraItmKitMetrics pra_itm_kit_evaluate(double alpha, double beta, double gamma);
double pra_itm_kit_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_kit_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_KIT_H */
