/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CP7_H
#define PRA_GAI_CP7_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CP7_ALPHA_CONST (64.0)
#define PRA_GAI_CP7_BETA_CONST (8.0)
#define PRA_GAI_CP7_GAMMA_CONST (1.0)

typedef struct PraGaiCp7Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCp7Metrics;

PraGaiCp7Metrics pra_gai_cp7_evaluate(double alpha, double beta, double gamma);
double pra_gai_cp7_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cp7_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CP7_H */
