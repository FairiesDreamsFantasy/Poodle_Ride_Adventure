/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_CMP_HUD_H
#define PRA_CMP_HUD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_CMP_HUD_ALPHA_CONST (1.0)
#define PRA_CMP_HUD_BETA_CONST (48.0)
#define PRA_CMP_HUD_GAMMA_CONST (0.997)

typedef struct PraCmpHudMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraCmpHudMetrics;

PraCmpHudMetrics pra_cmp_hud_evaluate(double alpha, double beta, double gamma);
double pra_cmp_hud_accum_window(const double *samples, uint32_t count, double weight);
bool pra_cmp_hud_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_CMP_HUD_H */
