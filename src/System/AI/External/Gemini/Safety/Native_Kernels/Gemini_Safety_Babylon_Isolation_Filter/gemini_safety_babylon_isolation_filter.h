/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SF1_H
#define PRA_GAI_SF1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SF1_ALPHA_CONST (4.0)
#define PRA_GAI_SF1_BETA_CONST (1.0)
#define PRA_GAI_SF1_GAMMA_CONST (9.0)

typedef struct PraGaiSf1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSf1Metrics;

PraGaiSf1Metrics pra_gai_sf1_evaluate(double alpha, double beta, double gamma);
double pra_gai_sf1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sf1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SF1_H */
