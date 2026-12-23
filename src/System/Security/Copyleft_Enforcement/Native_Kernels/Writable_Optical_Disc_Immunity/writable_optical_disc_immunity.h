/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_WRITABLE_H
#define PRA_SEC_WRITABLE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_WRM_FMT (10.0)
#define PRA_SEC_WRM_FREE (1.0)
#define PRA_SEC_WRM_OK (1.0)

typedef struct PraSecWrmMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecWrmMetrics;

PraSecWrmMetrics pra_sec_wrm_evaluate(double alpha, double beta, double gamma);
double pra_sec_wrm_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_wrm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_WRITABLE_H */
