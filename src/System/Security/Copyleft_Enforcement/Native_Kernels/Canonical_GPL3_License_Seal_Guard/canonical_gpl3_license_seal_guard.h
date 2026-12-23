/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_GPL_SEAL_H
#define PRA_SEC_GPL_SEAL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_GPL_V (3.0)
#define PRA_SEC_CC_V (4.0)
#define PRA_SEC_SEAL (1.0)

typedef struct PraSecGplMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecGplMetrics;

PraSecGplMetrics pra_sec_gpl_evaluate(double alpha, double beta, double gamma);
double pra_sec_gpl_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_gpl_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_GPL_SEAL_H */
