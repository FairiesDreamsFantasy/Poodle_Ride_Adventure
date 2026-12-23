/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CP3_H
#define PRA_GAI_CP3_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CP3_ALPHA_CONST (4.5)
#define PRA_GAI_CP3_BETA_CONST (7.0)
#define PRA_GAI_CP3_GAMMA_CONST (1.2)

typedef struct PraGaiCp3Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCp3Metrics;

PraGaiCp3Metrics pra_gai_cp3_evaluate(double alpha, double beta, double gamma);
double pra_gai_cp3_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cp3_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CP3_H */
