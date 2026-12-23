/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_HOMEBREW_H
#define PRA_SEC_HOMEBREW_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_HB_DEV (14.0)
#define PRA_SEC_HB_PRIO (1.0)
#define PRA_SEC_HB_OK (1.0)

typedef struct PraSecHbMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecHbMetrics;

PraSecHbMetrics pra_sec_hb_evaluate(double alpha, double beta, double gamma);
double pra_sec_hb_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_hb_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_HOMEBREW_H */
