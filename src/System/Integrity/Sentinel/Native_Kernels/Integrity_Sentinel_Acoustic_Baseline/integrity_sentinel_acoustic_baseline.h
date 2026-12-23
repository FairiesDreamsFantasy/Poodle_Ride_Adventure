/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_INT_SNT_H
#define PRA_INT_SNT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INT_SNT_ALPHA_CONST (0.5125)
#define PRA_INT_SNT_BETA_CONST (1.04)
#define PRA_INT_SNT_GAMMA_CONST (400.0)

typedef struct PraIntSntMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraIntSntMetrics;

PraIntSntMetrics pra_int_snt_evaluate(double alpha, double beta, double gamma);
double pra_int_snt_accum_window(const double *samples, uint32_t count, double weight);
bool pra_int_snt_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_INT_SNT_H */
