/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CS4_H
#define PRA_GAI_CS4_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CS4_ALPHA_CONST (1.4142135)
#define PRA_GAI_CS4_BETA_CONST (10.0)
#define PRA_GAI_CS4_GAMMA_CONST (1.0)

typedef struct PraGaiCs4Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCs4Metrics;

PraGaiCs4Metrics pra_gai_cs4_evaluate(double alpha, double beta, double gamma);
double pra_gai_cs4_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cs4_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CS4_H */
