/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SA1_H
#define PRA_GAI_SA1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SA1_ALPHA_CONST (40.0)
#define PRA_GAI_SA1_BETA_CONST (8.0)
#define PRA_GAI_SA1_GAMMA_CONST (2.0)

typedef struct PraGaiSa1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSa1Metrics;

PraGaiSa1Metrics pra_gai_sa1_evaluate(double alpha, double beta, double gamma);
double pra_gai_sa1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sa1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SA1_H */
