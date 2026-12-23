/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ACC_GEN_H
#define PRA_ACC_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ACC_GEN_ALPHA_CONST (3.0)
#define PRA_ACC_GEN_BETA_CONST (2.0)
#define PRA_ACC_GEN_GAMMA_CONST (5.0)

typedef struct PraAccGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraAccGenMetrics;

PraAccGenMetrics pra_acc_gen_evaluate(double alpha, double beta, double gamma);
double pra_acc_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_acc_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ACC_GEN_H */
