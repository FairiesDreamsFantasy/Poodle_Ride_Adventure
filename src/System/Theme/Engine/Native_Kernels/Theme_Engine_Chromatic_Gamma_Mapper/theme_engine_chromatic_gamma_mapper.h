/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_GAM_H
#define PRA_THM_GAM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_GAM_ALPHA_CONST (2.2)
#define PRA_THM_GAM_BETA_CONST (1.1)
#define PRA_THM_GAM_GAMMA_CONST (0.055)

typedef struct PraThmGamMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmGamMetrics;

PraThmGamMetrics pra_thm_gam_evaluate(double alpha, double beta, double gamma);
double pra_thm_gam_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_gam_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_GAM_H */
