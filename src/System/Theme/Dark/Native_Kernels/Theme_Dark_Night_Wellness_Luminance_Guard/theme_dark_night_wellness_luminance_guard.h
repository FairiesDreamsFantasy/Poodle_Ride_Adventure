/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_THM_NWL_H
#define PRA_THM_NWL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_THM_NWL_ALPHA_CONST (16.0)
#define PRA_THM_NWL_BETA_CONST (3.0)
#define PRA_THM_NWL_GAMMA_CONST (4.5)

typedef struct PraThmNwlMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraThmNwlMetrics;

PraThmNwlMetrics pra_thm_nwl_evaluate(double alpha, double beta, double gamma);
double pra_thm_nwl_accum_window(const double *samples, uint32_t count, double weight);
bool pra_thm_nwl_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_THM_NWL_H */
