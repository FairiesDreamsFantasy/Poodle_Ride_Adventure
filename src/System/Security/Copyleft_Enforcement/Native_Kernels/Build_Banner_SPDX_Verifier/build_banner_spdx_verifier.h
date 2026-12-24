/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_BUILD_BNR_H
#define PRA_SEC_BUILD_BNR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_BNR_OFF (0.0)
#define PRA_SEC_BNR_REQ (1.0)
#define PRA_SEC_BNR_OK (1.0)

typedef struct PraSecBnrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecBnrMetrics;

PraSecBnrMetrics pra_sec_bnr_evaluate(double alpha, double beta, double gamma);
double pra_sec_bnr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_bnr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_BUILD_BNR_H */
