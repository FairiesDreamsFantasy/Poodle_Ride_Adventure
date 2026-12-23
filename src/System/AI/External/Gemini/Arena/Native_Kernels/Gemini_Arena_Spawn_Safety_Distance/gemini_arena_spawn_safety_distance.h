/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_AR3_H
#define PRA_GAI_AR3_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_AR3_ALPHA_CONST (10.0)
#define PRA_GAI_AR3_BETA_CONST (30.0)
#define PRA_GAI_AR3_GAMMA_CONST (1.5)

typedef struct PraGaiAr3Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiAr3Metrics;

PraGaiAr3Metrics pra_gai_ar3_evaluate(double alpha, double beta, double gamma);
double pra_gai_ar3_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_ar3_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_AR3_H */
