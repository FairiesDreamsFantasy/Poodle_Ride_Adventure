/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AIC_BBL_H
#define PRA_AIC_BBL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AIC_BBL_ALPHA_CONST (19.5)
#define PRA_AIC_BBL_BETA_CONST (4.0)
#define PRA_AIC_BBL_GAMMA_CONST (1.0)

typedef struct PraAicBblMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraAicBblMetrics;

PraAicBblMetrics pra_aic_bbl_evaluate(double alpha, double beta, double gamma);
double pra_aic_bbl_accum_window(const double *samples, uint32_t count, double weight);
bool pra_aic_bbl_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AIC_BBL_H */
