/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AR_ELV_H
#define PRA_REG_AR_ELV_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_ARE_W (12.0)
#define PRA_REG_ARE_F (3.0)
#define PRA_REG_ARE_HZ (110.0)

typedef struct PraRegArElvMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegArElvMetrics;

PraRegArElvMetrics pra_reg_ar_elv_evaluate(double alpha, double beta, double gamma);
double pra_reg_ar_elv_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ar_elv_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AR_ELV_H */
