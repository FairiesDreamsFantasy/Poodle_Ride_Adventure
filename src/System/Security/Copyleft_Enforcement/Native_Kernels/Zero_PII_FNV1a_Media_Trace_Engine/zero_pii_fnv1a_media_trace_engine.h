/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_FNV1A_H
#define PRA_SEC_FNV1A_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_FNV_OFF (2166136261.0)
#define PRA_SEC_FNV_PRM (16777619.0)
#define PRA_SEC_FNV_PII (0.0)

typedef struct PraSecFnvMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecFnvMetrics;

PraSecFnvMetrics pra_sec_fnv_evaluate(double alpha, double beta, double gamma);
double pra_sec_fnv_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_fnv_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_FNV1A_H */
