/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_OPEN_BRW_H
#define PRA_SEC_OPEN_BRW_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_BRW_CNT (18.0)
#define PRA_SEC_BRW_FAIL (1.0)
#define PRA_SEC_BRW_PII (0.0)

typedef struct PraSecBrwMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecBrwMetrics;

PraSecBrwMetrics pra_sec_brw_evaluate(double alpha, double beta, double gamma);
double pra_sec_brw_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_brw_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_OPEN_BRW_H */
