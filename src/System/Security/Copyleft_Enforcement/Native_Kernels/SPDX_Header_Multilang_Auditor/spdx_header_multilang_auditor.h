/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_SPDX_AUDIT_H
#define PRA_SEC_SPDX_AUDIT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_SPD_REQ (1.0)
#define PRA_SEC_SPD_LANG (11.0)
#define PRA_SEC_SPD_OK (1.0)

typedef struct PraSecSpdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecSpdMetrics;

PraSecSpdMetrics pra_sec_spd_evaluate(double alpha, double beta, double gamma);
double pra_sec_spd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_spd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_SPDX_AUDIT_H */
