/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_EME_IMMUNE_H
#define PRA_SEC_EME_IMMUNE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_EME_PASS (0.0)
#define PRA_SEC_EME_ACT (6.0)
#define PRA_SEC_EME_OK (1.0)

typedef struct PraSecEmeMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecEmeMetrics;

PraSecEmeMetrics pra_sec_eme_evaluate(double alpha, double beta, double gamma);
double pra_sec_eme_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_eme_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_EME_IMMUNE_H */
