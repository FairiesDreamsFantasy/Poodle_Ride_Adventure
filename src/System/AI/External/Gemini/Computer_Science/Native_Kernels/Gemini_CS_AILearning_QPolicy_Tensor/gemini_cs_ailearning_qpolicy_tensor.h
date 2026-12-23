/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CS1_H
#define PRA_GAI_CS1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CS1_ALPHA_CONST (0.95)
#define PRA_GAI_CS1_BETA_CONST (0.1)
#define PRA_GAI_CS1_GAMMA_CONST (1.0)

typedef struct PraGaiCs1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCs1Metrics;

PraGaiCs1Metrics pra_gai_cs1_evaluate(double alpha, double beta, double gamma);
double pra_gai_cs1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cs1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CS1_H */
