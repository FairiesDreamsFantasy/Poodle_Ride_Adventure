/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_AR5_H
#define PRA_GAI_AR5_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_AR5_ALPHA_CONST (30.0)
#define PRA_GAI_AR5_BETA_CONST (40.0)
#define PRA_GAI_AR5_GAMMA_CONST (4.0)

typedef struct PraGaiAr5Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiAr5Metrics;

PraGaiAr5Metrics pra_gai_ar5_evaluate(double alpha, double beta, double gamma);
double pra_gai_ar5_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_ar5_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_AR5_H */
