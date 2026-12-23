/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AR_GARDEN_H
#define PRA_REG_AR_GARDEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_ARG_L1 (1.0)
#define PRA_REG_ARG_L2 (2.0)
#define PRA_REG_ARG_BAN (4.0)

typedef struct PraRegArGgcMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegArGgcMetrics;

PraRegArGgcMetrics pra_reg_ar_ggc_evaluate(double alpha, double beta, double gamma);
double pra_reg_ar_ggc_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ar_ggc_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AR_GARDEN_H */
