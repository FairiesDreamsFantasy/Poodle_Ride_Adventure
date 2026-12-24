/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_INTP_GEN_H
#define PRA_INTP_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INTP_GEN_ALPHA_CONST (2.0)
#define PRA_INTP_GEN_BETA_CONST (4.0)
#define PRA_INTP_GEN_GAMMA_CONST (10.0)

typedef struct PraIntpGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraIntpGenMetrics;

PraIntpGenMetrics pra_intp_gen_evaluate(double alpha, double beta, double gamma);
double pra_intp_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_intp_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_INTP_GEN_H */
