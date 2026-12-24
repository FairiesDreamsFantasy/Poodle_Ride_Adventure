/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_ANM_H
#define PRA_THM_ANM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_ANM_ALPHA_CONST (0.42)
#define PRA_THM_ANM_BETA_CONST (0.58)
#define PRA_THM_ANM_GAMMA_CONST (300.0)

typedef struct PraThmAnmMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmAnmMetrics;

PraThmAnmMetrics pra_thm_anm_evaluate(double alpha, double beta, double gamma);
double pra_thm_anm_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_anm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_ANM_H */
