/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CS5_H
#define PRA_GAI_CS5_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CS5_ALPHA_CONST (0.3660254)
#define PRA_GAI_CS5_BETA_CONST (0.2113248)
#define PRA_GAI_CS5_GAMMA_CONST (2.0)

typedef struct PraGaiCs5Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCs5Metrics;

PraGaiCs5Metrics pra_gai_cs5_evaluate(double alpha, double beta, double gamma);
double pra_gai_cs5_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cs5_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CS5_H */
