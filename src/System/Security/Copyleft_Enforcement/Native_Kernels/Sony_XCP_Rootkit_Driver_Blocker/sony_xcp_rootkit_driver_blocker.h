/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_ROOTKIT_H
#define PRA_SEC_ROOTKIT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_XCP_VEC (10.0)
#define PRA_SEC_XCP_BLK (1.0)
#define PRA_SEC_XCP_OK (1.0)

typedef struct PraSecXcpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecXcpMetrics;

PraSecXcpMetrics pra_sec_xcp_evaluate(double alpha, double beta, double gamma);
double pra_sec_xcp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_xcp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_ROOTKIT_H */
