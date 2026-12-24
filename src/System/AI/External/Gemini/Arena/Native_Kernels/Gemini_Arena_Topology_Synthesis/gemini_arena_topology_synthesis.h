/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_AR1_H
#define PRA_GAI_AR1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_AR1_ALPHA_CONST (40.0)
#define PRA_GAI_AR1_BETA_CONST (200.0)
#define PRA_GAI_AR1_GAMMA_CONST (3.0)

typedef struct PraGaiAr1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiAr1Metrics;

PraGaiAr1Metrics pra_gai_ar1_evaluate(double alpha, double beta, double gamma);
double pra_gai_ar1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_ar1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_AR1_H */
