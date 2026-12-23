/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_SWITCH_NX_H
#define PRA_SEC_SWITCH_NX_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_NX_CAP (26.0)
#define PRA_SEC_NX_CAR (13.0)
#define PRA_SEC_NX_FOY (100.0)

typedef struct PraSecNxMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecNxMetrics;

PraSecNxMetrics pra_sec_nx_evaluate(double alpha, double beta, double gamma);
double pra_sec_nx_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_nx_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_SWITCH_NX_H */
