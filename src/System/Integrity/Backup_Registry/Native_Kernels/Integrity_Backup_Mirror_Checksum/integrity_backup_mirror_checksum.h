/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_INT_BAK_H
#define PRA_INT_BAK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INT_BAK_ALPHA_CONST (3.0)
#define PRA_INT_BAK_BETA_CONST (4.0)
#define PRA_INT_BAK_GAMMA_CONST (10.0)

typedef struct PraIntBakMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraIntBakMetrics;

PraIntBakMetrics pra_int_bak_evaluate(double alpha, double beta, double gamma);
double pra_int_bak_accum_window(const double *samples, uint32_t count, double weight);
bool pra_int_bak_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_INT_BAK_H */
