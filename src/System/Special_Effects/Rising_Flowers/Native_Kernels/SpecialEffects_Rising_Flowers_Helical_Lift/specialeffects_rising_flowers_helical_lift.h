/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SFX_FLW_H
#define PRA_SFX_FLW_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SFX_FLW_ALPHA_CONST (1.8)
#define PRA_SFX_FLW_BETA_CONST (0.618)
#define PRA_SFX_FLW_GAMMA_CONST (4.0)

typedef struct PraSfxFlwMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSfxFlwMetrics;

PraSfxFlwMetrics pra_sfx_flw_evaluate(double alpha, double beta, double gamma);
double pra_sfx_flw_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sfx_flw_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SFX_FLW_H */
