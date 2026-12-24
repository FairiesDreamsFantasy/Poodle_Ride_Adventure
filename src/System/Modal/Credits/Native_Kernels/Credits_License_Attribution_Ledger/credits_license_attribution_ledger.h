/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_CREDITS_H
#define PRA_MOD_CREDITS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_CRD_GPL (3.0)
#define PRA_MOD_CRD_CC (4.0)
#define PRA_MOD_CRD_SEC (6.0)

typedef struct PraModCrdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModCrdMetrics;

PraModCrdMetrics pra_mod_crd_evaluate(double alpha, double beta, double gamma);
double pra_mod_crd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_crd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_CREDITS_H */
