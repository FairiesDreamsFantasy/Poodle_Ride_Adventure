/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CS2_H
#define PRA_GAI_CS2_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CS2_ALPHA_CONST (8.0)
#define PRA_GAI_CS2_BETA_CONST (32.0)
#define PRA_GAI_CS2_GAMMA_CONST (0.5)

typedef struct PraGaiCs2Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCs2Metrics;

PraGaiCs2Metrics pra_gai_cs2_evaluate(double alpha, double beta, double gamma);
double pra_gai_cs2_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cs2_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CS2_H */
