/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_CMP_ANS_H
#define PRA_CMP_ANS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_CMP_ANS_ALPHA_CONST (4.0)
#define PRA_CMP_ANS_BETA_CONST (3.0)
#define PRA_CMP_ANS_GAMMA_CONST (12.0)

typedef struct PraCmpAnsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraCmpAnsMetrics;

PraCmpAnsMetrics pra_cmp_ans_evaluate(double alpha, double beta, double gamma);
double pra_cmp_ans_accum_window(const double *samples, uint32_t count, double weight);
bool pra_cmp_ans_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_CMP_ANS_H */
