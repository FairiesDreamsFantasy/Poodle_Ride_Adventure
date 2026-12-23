/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SA9_H
#define PRA_GAI_SA9_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SA9_ALPHA_CONST (0.88)
#define PRA_GAI_SA9_BETA_CONST (120.0)
#define PRA_GAI_SA9_GAMMA_CONST (150.0)

typedef struct PraGaiSa9Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSa9Metrics;

PraGaiSa9Metrics pra_gai_sa9_evaluate(double alpha, double beta, double gamma);
double pra_gai_sa9_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sa9_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SA9_H */
