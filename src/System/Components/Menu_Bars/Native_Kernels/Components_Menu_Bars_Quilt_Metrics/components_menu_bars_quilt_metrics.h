/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_CMP_MNU_H
#define PRA_CMP_MNU_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_CMP_MNU_ALPHA_CONST (44.0)
#define PRA_CMP_MNU_BETA_CONST (8.0)
#define PRA_CMP_MNU_GAMMA_CONST (6.0)

typedef struct PraCmpMnuMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraCmpMnuMetrics;

PraCmpMnuMetrics pra_cmp_mnu_evaluate(double alpha, double beta, double gamma);
double pra_cmp_mnu_accum_window(const double *samples, uint32_t count, double weight);
bool pra_cmp_mnu_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_CMP_MNU_H */
