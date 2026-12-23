/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ACC_ENG_H
#define PRA_ACC_ENG_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ACC_ENG_ALPHA_CONST (4.5)
#define PRA_ACC_ENG_BETA_CONST (7.0)
#define PRA_ACC_ENG_GAMMA_CONST (1.0)

typedef struct PraAccEngMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraAccEngMetrics;

PraAccEngMetrics pra_acc_eng_evaluate(double alpha, double beta, double gamma);
double pra_acc_eng_accum_window(const double *samples, uint32_t count, double weight);
bool pra_acc_eng_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ACC_ENG_H */
