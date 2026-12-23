/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_STORE_WRAP_H
#define PRA_SEC_STORE_WRAP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_STR_2FA (2.0)
#define PRA_SEC_STR_BLK (1.0)
#define PRA_SEC_STR_OK (1.0)

typedef struct PraSecStrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecStrMetrics;

PraSecStrMetrics pra_sec_str_evaluate(double alpha, double beta, double gamma);
double pra_sec_str_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_str_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_STORE_WRAP_H */
