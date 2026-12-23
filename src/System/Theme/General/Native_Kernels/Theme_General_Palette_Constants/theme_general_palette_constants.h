/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_GEN_H
#define PRA_THM_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_GEN_ALPHA_CONST (3.0)
#define PRA_THM_GEN_BETA_CONST (16.0)
#define PRA_THM_GEN_GAMMA_CONST (3.0)

typedef struct PraThmGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmGenMetrics;

PraThmGenMetrics pra_thm_gen_evaluate(double alpha, double beta, double gamma);
double pra_thm_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_GEN_H */
