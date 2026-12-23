/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UTL_GEN_H
#define PRA_UTL_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UTL_GEN_ALPHA_CONST (1e-09)
#define PRA_UTL_GEN_BETA_CONST (1.0)
#define PRA_UTL_GEN_GAMMA_CONST (2.0)

typedef struct PraUtlGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUtlGenMetrics;

PraUtlGenMetrics pra_utl_gen_evaluate(double alpha, double beta, double gamma);
double pra_utl_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_utl_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UTL_GEN_H */
