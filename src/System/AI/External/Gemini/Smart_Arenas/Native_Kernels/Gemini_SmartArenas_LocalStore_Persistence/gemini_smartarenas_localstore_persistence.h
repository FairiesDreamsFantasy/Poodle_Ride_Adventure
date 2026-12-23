/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SA6_H
#define PRA_GAI_SA6_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SA6_ALPHA_CONST (512.0)
#define PRA_GAI_SA6_BETA_CONST (4.0)
#define PRA_GAI_SA6_GAMMA_CONST (2.0)

typedef struct PraGaiSa6Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSa6Metrics;

PraGaiSa6Metrics pra_gai_sa6_evaluate(double alpha, double beta, double gamma);
double pra_gai_sa6_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sa6_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SA6_H */
