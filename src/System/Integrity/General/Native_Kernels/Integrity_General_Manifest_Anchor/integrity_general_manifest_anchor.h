/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_INT_GEN_H
#define PRA_INT_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INT_GEN_ALPHA_CONST (2.0)
#define PRA_INT_GEN_BETA_CONST (3.0)
#define PRA_INT_GEN_GAMMA_CONST (7.0)

typedef struct PraIntGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraIntGenMetrics;

PraIntGenMetrics pra_int_gen_evaluate(double alpha, double beta, double gamma);
double pra_int_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_int_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_INT_GEN_H */
