/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_PERM_SWAP_H
#define PRA_SEC_PERM_SWAP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_SWP_MASK (4.0)
#define PRA_SEC_SWP_PEN (100.0)
#define PRA_SEC_SWP_OK (1.0)

typedef struct PraSecSwpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecSwpMetrics;

PraSecSwpMetrics pra_sec_swp_evaluate(double alpha, double beta, double gamma);
double pra_sec_swp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_swp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_PERM_SWAP_H */
