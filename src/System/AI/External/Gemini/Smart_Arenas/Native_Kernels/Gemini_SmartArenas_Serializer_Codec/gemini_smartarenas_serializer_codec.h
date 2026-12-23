/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SA5_H
#define PRA_GAI_SA5_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SA5_ALPHA_CONST (8.0)
#define PRA_GAI_SA5_BETA_CONST (64.0)
#define PRA_GAI_SA5_GAMMA_CONST (1.0)

typedef struct PraGaiSa5Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSa5Metrics;

PraGaiSa5Metrics pra_gai_sa5_evaluate(double alpha, double beta, double gamma);
double pra_gai_sa5_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sa5_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SA5_H */
