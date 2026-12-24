/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_IDC_H
#define PRA_THM_IDC_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_IDC_ALPHA_CONST (4.5)
#define PRA_THM_IDC_BETA_CONST (16.0)
#define PRA_THM_IDC_GAMMA_CONST (3.0)

typedef struct PraThmIdcMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmIdcMetrics;

PraThmIdcMetrics pra_thm_idc_evaluate(double alpha, double beta, double gamma);
double pra_thm_idc_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_idc_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_IDC_H */
