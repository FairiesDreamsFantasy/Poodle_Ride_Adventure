/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_HWV_HDM_H
#define PRA_HWV_HDM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_HWV_HDM_ALPHA_CONST (148.5)
#define PRA_HWV_HDM_BETA_CONST (60.0)
#define PRA_HWV_HDM_GAMMA_CONST (2.2)

typedef struct PraHwvHdmMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraHwvHdmMetrics;

PraHwvHdmMetrics pra_hwv_hdm_evaluate(double alpha, double beta, double gamma);
double pra_hwv_hdm_accum_window(const double *samples, uint32_t count, double weight);
bool pra_hwv_hdm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HWV_HDM_H */
