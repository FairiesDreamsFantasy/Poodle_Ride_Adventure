/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_INT_FWS_H
#define PRA_INT_FWS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INT_FWS_ALPHA_CONST (4.0)
#define PRA_INT_FWS_BETA_CONST (1.0)
#define PRA_INT_FWS_GAMMA_CONST (9.98)

typedef struct PraIntFwsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraIntFwsMetrics;

PraIntFwsMetrics pra_int_fws_evaluate(double alpha, double beta, double gamma);
double pra_int_fws_accum_window(const double *samples, uint32_t count, double weight);
bool pra_int_fws_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_INT_FWS_H */
