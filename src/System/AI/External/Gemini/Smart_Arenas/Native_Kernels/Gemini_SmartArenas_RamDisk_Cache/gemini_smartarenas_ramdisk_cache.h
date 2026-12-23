/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SA3_H
#define PRA_GAI_SA3_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SA3_ALPHA_CONST (4096.0)
#define PRA_GAI_SA3_BETA_CONST (32.0)
#define PRA_GAI_SA3_GAMMA_CONST (0.95)

typedef struct PraGaiSa3Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSa3Metrics;

PraGaiSa3Metrics pra_gai_sa3_evaluate(double alpha, double beta, double gamma);
double pra_gai_sa3_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sa3_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SA3_H */
