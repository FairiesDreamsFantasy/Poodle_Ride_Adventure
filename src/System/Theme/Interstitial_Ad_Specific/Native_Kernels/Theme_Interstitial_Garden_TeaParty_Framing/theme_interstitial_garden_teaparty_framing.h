/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_IAD_H
#define PRA_THM_IAD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_IAD_ALPHA_CONST (16.0)
#define PRA_THM_IAD_BETA_CONST (9.0)
#define PRA_THM_IAD_GAMMA_CONST (2.5)

typedef struct PraThmIadMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmIadMetrics;

PraThmIadMetrics pra_thm_iad_evaluate(double alpha, double beta, double gamma);
double pra_thm_iad_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_iad_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_IAD_H */
