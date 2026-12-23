/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_OPTICAL_H
#define PRA_SEC_OPTICAL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_DSC_SEC (2048.0)
#define PRA_SEC_DSC_SIG (9.0)
#define PRA_SEC_DSC_OK (1.0)

typedef struct PraSecDscMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecDscMetrics;

PraSecDscMetrics pra_sec_dsc_evaluate(double alpha, double beta, double gamma);
double pra_sec_dsc_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_dsc_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_OPTICAL_H */
