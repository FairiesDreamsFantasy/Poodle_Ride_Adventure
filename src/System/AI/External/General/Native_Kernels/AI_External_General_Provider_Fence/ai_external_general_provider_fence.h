/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AIE_GEN_H
#define PRA_AIE_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AIE_GEN_ALPHA_CONST (1.0)
#define PRA_AIE_GEN_BETA_CONST (2.0)
#define PRA_AIE_GEN_GAMMA_CONST (4.0)

typedef struct PraAieGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraAieGenMetrics;

PraAieGenMetrics pra_aie_gen_evaluate(double alpha, double beta, double gamma);
double pra_aie_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_aie_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AIE_GEN_H */
