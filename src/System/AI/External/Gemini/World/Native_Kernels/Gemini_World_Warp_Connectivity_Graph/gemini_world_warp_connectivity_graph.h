/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_WL2_H
#define PRA_GAI_WL2_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_WL2_ALPHA_CONST (19.5)
#define PRA_GAI_WL2_BETA_CONST (4.0)
#define PRA_GAI_WL2_GAMMA_CONST (2.0)

typedef struct PraGaiWl2Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiWl2Metrics;

PraGaiWl2Metrics pra_gai_wl2_evaluate(double alpha, double beta, double gamma);
double pra_gai_wl2_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_wl2_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_WL2_H */
