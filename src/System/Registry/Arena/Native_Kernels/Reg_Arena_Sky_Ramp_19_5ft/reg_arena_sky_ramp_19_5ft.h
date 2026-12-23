/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AR_SKY_H
#define PRA_REG_AR_SKY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_ARS_W (19.5)
#define PRA_REG_ARS_D (60.0)
#define PRA_REG_ARS_C (50.0)

typedef struct PraRegArSkyMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegArSkyMetrics;

PraRegArSkyMetrics pra_reg_ar_sky_evaluate(double alpha, double beta, double gamma);
double pra_reg_ar_sky_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ar_sky_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AR_SKY_H */
