/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_CMP_GEN_H
#define PRA_CMP_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_CMP_GEN_ALPHA_CONST (8.0)
#define PRA_CMP_GEN_BETA_CONST (4.0)
#define PRA_CMP_GEN_GAMMA_CONST (2.0)

typedef struct PraCmpGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraCmpGenMetrics;

PraCmpGenMetrics pra_cmp_gen_evaluate(double alpha, double beta, double gamma);
double pra_cmp_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_cmp_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_CMP_GEN_H */
