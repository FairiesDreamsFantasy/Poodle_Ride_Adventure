/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SA8_H
#define PRA_GAI_SA8_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SA8_ALPHA_CONST (1.0)
#define PRA_GAI_SA8_BETA_CONST (10.0)
#define PRA_GAI_SA8_GAMMA_CONST (2.0)

typedef struct PraGaiSa8Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSa8Metrics;

PraGaiSa8Metrics pra_gai_sa8_evaluate(double alpha, double beta, double gamma);
double pra_gai_sa8_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sa8_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SA8_H */
