/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_INT_CRG_H
#define PRA_INT_CRG_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INT_CRG_ALPHA_CONST (300.0)
#define PRA_INT_CRG_BETA_CONST (400.0)
#define PRA_INT_CRG_GAMMA_CONST (1.05)

typedef struct PraIntCrgMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraIntCrgMetrics;

PraIntCrgMetrics pra_int_crg_evaluate(double alpha, double beta, double gamma);
double pra_int_crg_accum_window(const double *samples, uint32_t count, double weight);
bool pra_int_crg_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_INT_CRG_H */
