/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_WL1_H
#define PRA_GAI_WL1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_WL1_ALPHA_CONST (16.0)
#define PRA_GAI_WL1_BETA_CONST (3.0)
#define PRA_GAI_WL1_GAMMA_CONST (2.5)

typedef struct PraGaiWl1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiWl1Metrics;

PraGaiWl1Metrics pra_gai_wl1_evaluate(double alpha, double beta, double gamma);
double pra_gai_wl1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_wl1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_WL1_H */
