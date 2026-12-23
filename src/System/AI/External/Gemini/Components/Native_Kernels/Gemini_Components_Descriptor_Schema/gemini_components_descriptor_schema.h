/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CP1_H
#define PRA_GAI_CP1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CP1_ALPHA_CONST (16.0)
#define PRA_GAI_CP1_BETA_CONST (8.0)
#define PRA_GAI_CP1_GAMMA_CONST (2.0)

typedef struct PraGaiCp1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCp1Metrics;

PraGaiCp1Metrics pra_gai_cp1_evaluate(double alpha, double beta, double gamma);
double pra_gai_cp1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cp1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CP1_H */
