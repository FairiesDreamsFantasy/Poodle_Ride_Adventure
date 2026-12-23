/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_CLOUD_DRM_H
#define PRA_SEC_CLOUD_DRM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_SRV_OFF (1.0)
#define PRA_SEC_SRV_FACT (2.0)
#define PRA_SEC_SRV_OK (1.0)

typedef struct PraSecSrvMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecSrvMetrics;

PraSecSrvMetrics pra_sec_srv_evaluate(double alpha, double beta, double gamma);
double pra_sec_srv_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_srv_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_CLOUD_DRM_H */
