/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_HDCP_TPM_H
#define PRA_SEC_HDCP_TPM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_HDC_V (2.2)
#define PRA_SEC_TPM_V (2.0)
#define PRA_SEC_HDC_OK (1.0)

typedef struct PraSecHdcpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecHdcpMetrics;

PraSecHdcpMetrics pra_sec_hdcp_evaluate(double alpha, double beta, double gamma);
double pra_sec_hdcp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_hdcp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_HDCP_TPM_H */
