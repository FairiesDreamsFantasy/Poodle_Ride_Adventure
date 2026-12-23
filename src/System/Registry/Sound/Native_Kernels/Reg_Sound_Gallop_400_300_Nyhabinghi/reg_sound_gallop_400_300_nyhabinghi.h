/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_SND_GALLOP_H
#define PRA_REG_SND_GALLOP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_SGL_A (400.0)
#define PRA_REG_SGL_AA (300.0)
#define PRA_REG_SGL_BEATS (3.0)

typedef struct PraRegSndGalMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegSndGalMetrics;

PraRegSndGalMetrics pra_reg_snd_gal_evaluate(double alpha, double beta, double gamma);
double pra_reg_snd_gal_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_snd_gal_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_SND_GALLOP_H */
