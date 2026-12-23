/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_CP5_H
#define PRA_GAI_CP5_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_CP5_ALPHA_CONST (150.0)
#define PRA_GAI_CP5_BETA_CONST (60.0)
#define PRA_GAI_CP5_GAMMA_CONST (3.0)

typedef struct PraGaiCp5Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiCp5Metrics;

PraGaiCp5Metrics pra_gai_cp5_evaluate(double alpha, double beta, double gamma);
double pra_gai_cp5_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_cp5_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_CP5_H */
