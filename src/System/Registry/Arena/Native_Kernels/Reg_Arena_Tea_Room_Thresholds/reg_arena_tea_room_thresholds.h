/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AR_TEA_H
#define PRA_REG_AR_TEA_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_ART_MIN (30.0)
#define PRA_REG_ART_MAX (40.0)
#define PRA_REG_ART_Y (200.0)

typedef struct PraRegArTeaMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegArTeaMetrics;

PraRegArTeaMetrics pra_reg_ar_tea_evaluate(double alpha, double beta, double gamma);
double pra_reg_ar_tea_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ar_tea_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AR_TEA_H */
