/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_AR2_H
#define PRA_GAI_AR2_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_AR2_ALPHA_CONST (120.0)
#define PRA_GAI_AR2_BETA_CONST (150.0)
#define PRA_GAI_AR2_GAMMA_CONST (300.0)

typedef struct PraGaiAr2Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiAr2Metrics;

PraGaiAr2Metrics pra_gai_ar2_evaluate(double alpha, double beta, double gamma);
double pra_gai_ar2_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_ar2_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_AR2_H */
