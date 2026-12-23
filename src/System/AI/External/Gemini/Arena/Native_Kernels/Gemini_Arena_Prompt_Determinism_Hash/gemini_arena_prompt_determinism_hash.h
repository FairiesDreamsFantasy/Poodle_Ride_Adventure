/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_AR6_H
#define PRA_GAI_AR6_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_AR6_ALPHA_CONST (216.0)
#define PRA_GAI_AR6_BETA_CONST (7.0)
#define PRA_GAI_AR6_GAMMA_CONST (3.0)

typedef struct PraGaiAr6Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiAr6Metrics;

PraGaiAr6Metrics pra_gai_ar6_evaluate(double alpha, double beta, double gamma);
double pra_gai_ar6_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_ar6_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_AR6_H */
