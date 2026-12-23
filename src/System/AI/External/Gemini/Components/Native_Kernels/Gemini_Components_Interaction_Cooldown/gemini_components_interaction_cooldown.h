/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CP4_H
#define PRA_GAI_CP4_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CP4_ALPHA_CONST (250.0)
#define PRA_GAI_CP4_BETA_CONST (16.6667)
#define PRA_GAI_CP4_GAMMA_CONST (2.0)

typedef struct PraGaiCp4Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCp4Metrics;

PraGaiCp4Metrics pra_gai_cp4_evaluate(double alpha, double beta, double gamma);
double pra_gai_cp4_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cp4_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CP4_H */
