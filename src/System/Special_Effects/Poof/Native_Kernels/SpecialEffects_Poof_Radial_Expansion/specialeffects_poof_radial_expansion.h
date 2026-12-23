/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SFX_POF_H
#define PRA_SFX_POF_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SFX_POF_ALPHA_CONST (3.2)
#define PRA_SFX_POF_BETA_CONST (0.9)
#define PRA_SFX_POF_GAMMA_CONST (12.0)

typedef struct PraSfxPofMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSfxPofMetrics;

PraSfxPofMetrics pra_sfx_pof_evaluate(double alpha, double beta, double gamma);
double pra_sfx_pof_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sfx_pof_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SFX_POF_H */
