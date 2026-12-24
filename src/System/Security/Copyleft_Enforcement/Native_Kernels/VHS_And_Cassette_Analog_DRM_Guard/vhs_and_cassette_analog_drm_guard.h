/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_ANALOG_DRM_H
#define PRA_SEC_ANALOG_DRM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_VHS_AGC (60.0)
#define PRA_SEC_VHS_FSK (2400.0)
#define PRA_SEC_VHS_OK (1.0)

typedef struct PraSecVhsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecVhsMetrics;

PraSecVhsMetrics pra_sec_vhs_evaluate(double alpha, double beta, double gamma);
double pra_sec_vhs_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_vhs_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_ANALOG_DRM_H */
