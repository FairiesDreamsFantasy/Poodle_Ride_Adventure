/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CP2_H
#define PRA_GAI_CP2_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CP2_ALPHA_CONST (48.0)
#define PRA_GAI_CP2_BETA_CONST (12.0)
#define PRA_GAI_CP2_GAMMA_CONST (1.0)

typedef struct PraGaiCp2Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCp2Metrics;

PraGaiCp2Metrics pra_gai_cp2_evaluate(double alpha, double beta, double gamma);
double pra_gai_cp2_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cp2_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CP2_H */
