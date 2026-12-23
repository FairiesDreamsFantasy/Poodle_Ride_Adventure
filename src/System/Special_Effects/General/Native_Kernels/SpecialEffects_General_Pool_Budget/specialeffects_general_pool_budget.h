/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SFX_GEN_H
#define PRA_SFX_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SFX_GEN_ALPHA_CONST (256.0)
#define PRA_SFX_GEN_BETA_CONST (16.0)
#define PRA_SFX_GEN_GAMMA_CONST (1.0)

typedef struct PraSfxGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSfxGenMetrics;

PraSfxGenMetrics pra_sfx_gen_evaluate(double alpha, double beta, double gamma);
double pra_sfx_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sfx_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SFX_GEN_H */
