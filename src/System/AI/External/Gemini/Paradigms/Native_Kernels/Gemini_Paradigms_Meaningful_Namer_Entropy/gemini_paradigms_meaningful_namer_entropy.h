/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_PR1_H
#define PRA_GAI_PR1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_PR1_ALPHA_CONST (10.0)
#define PRA_GAI_PR1_BETA_CONST (3.0)
#define PRA_GAI_PR1_GAMMA_CONST (1.0)

typedef struct PraGaiPr1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiPr1Metrics;

PraGaiPr1Metrics pra_gai_pr1_evaluate(double alpha, double beta, double gamma);
double pra_gai_pr1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_pr1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_PR1_H */
