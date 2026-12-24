/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_FORK_LIB_H
#define PRA_SEC_FORK_LIB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_FRK_CH (8.0)
#define PRA_SEC_FRK_FRE (1.0)
#define PRA_SEC_FRK_OK (1.0)

typedef struct PraSecFrkMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecFrkMetrics;

PraSecFrkMetrics pra_sec_frk_evaluate(double alpha, double beta, double gamma);
double pra_sec_frk_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_frk_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_FORK_LIB_H */
