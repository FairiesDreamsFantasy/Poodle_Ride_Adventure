/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_BTP_H
#define PRA_ITM_BTP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_BTP_ALPHA_CONST (19.5)
#define PRA_ITM_BTP_BETA_CONST (400.0)
#define PRA_ITM_BTP_GAMMA_CONST (2.5)

typedef struct PraItmBtpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmBtpMetrics;

PraItmBtpMetrics pra_itm_btp_evaluate(double alpha, double beta, double gamma);
double pra_itm_btp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_btp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_BTP_H */
