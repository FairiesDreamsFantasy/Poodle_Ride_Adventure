/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_PRS_H
#define PRA_THM_PRS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_PRS_ALPHA_CONST (7.0)
#define PRA_THM_PRS_BETA_CONST (4.5)
#define PRA_THM_PRS_GAMMA_CONST (2.2)

typedef struct PraThmPrsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmPrsMetrics;

PraThmPrsMetrics pra_thm_prs_evaluate(double alpha, double beta, double gamma);
double pra_thm_prs_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_prs_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_PRS_H */
