/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SA4_H
#define PRA_GAI_SA4_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SA4_ALPHA_CONST (16.0)
#define PRA_GAI_SA4_BETA_CONST (300.0)
#define PRA_GAI_SA4_GAMMA_CONST (400.0)

typedef struct PraGaiSa4Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSa4Metrics;

PraGaiSa4Metrics pra_gai_sa4_evaluate(double alpha, double beta, double gamma);
double pra_gai_sa4_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sa4_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SA4_H */
