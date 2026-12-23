/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SFX_ANM_H
#define PRA_SFX_ANM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SFX_ANM_ALPHA_CONST (1.5)
#define PRA_SFX_ANM_BETA_CONST (0.85)
#define PRA_SFX_ANM_GAMMA_CONST (60.0)

typedef struct PraSfxAnmMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSfxAnmMetrics;

PraSfxAnmMetrics pra_sfx_anm_evaluate(double alpha, double beta, double gamma);
double pra_sfx_anm_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sfx_anm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SFX_ANM_H */
