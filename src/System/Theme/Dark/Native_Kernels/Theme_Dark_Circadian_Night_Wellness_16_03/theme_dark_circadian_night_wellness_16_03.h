/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_DRK_H
#define PRA_THM_DRK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_DRK_ALPHA_CONST (16.0)
#define PRA_THM_DRK_BETA_CONST (3.0)
#define PRA_THM_DRK_GAMMA_CONST (460.0)

typedef struct PraThmDrkMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmDrkMetrics;

PraThmDrkMetrics pra_thm_drk_evaluate(double alpha, double beta, double gamma);
double pra_thm_drk_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_drk_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_DRK_H */
