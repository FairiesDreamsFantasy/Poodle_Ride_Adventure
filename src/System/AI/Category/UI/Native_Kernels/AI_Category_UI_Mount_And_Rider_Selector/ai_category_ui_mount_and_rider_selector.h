/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AIC_UIS_H
#define PRA_AIC_UIS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AIC_UIS_ALPHA_CONST (12.0)
#define PRA_AIC_UIS_BETA_CONST (48.0)
#define PRA_AIC_UIS_GAMMA_CONST (6.0)

typedef struct PraAicUisMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraAicUisMetrics;

PraAicUisMetrics pra_aic_uis_evaluate(double alpha, double beta, double gamma);
double pra_aic_uis_accum_window(const double *samples, uint32_t count, double weight);
bool pra_aic_uis_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AIC_UIS_H */
