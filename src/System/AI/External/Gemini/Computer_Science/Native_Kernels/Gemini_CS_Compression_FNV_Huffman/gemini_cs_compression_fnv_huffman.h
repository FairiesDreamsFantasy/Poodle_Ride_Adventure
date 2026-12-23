/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CS3_H
#define PRA_GAI_CS3_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CS3_ALPHA_CONST (8.0)
#define PRA_GAI_CS3_BETA_CONST (256.0)
#define PRA_GAI_CS3_GAMMA_CONST (1.0)

typedef struct PraGaiCs3Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCs3Metrics;

PraGaiCs3Metrics pra_gai_cs3_evaluate(double alpha, double beta, double gamma);
double pra_gai_cs3_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cs3_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CS3_H */
