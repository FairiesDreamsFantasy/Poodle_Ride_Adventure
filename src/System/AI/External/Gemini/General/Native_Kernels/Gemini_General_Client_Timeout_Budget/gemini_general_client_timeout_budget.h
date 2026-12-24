/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_GEN_H
#define PRA_GAI_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_GEN_ALPHA_CONST (5000.0)
#define PRA_GAI_GEN_BETA_CONST (3.0)
#define PRA_GAI_GEN_GAMMA_CONST (1.5)

typedef struct PraGaiGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiGenMetrics;

PraGaiGenMetrics pra_gai_gen_evaluate(double alpha, double beta, double gamma);
double pra_gai_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_GEN_H */
