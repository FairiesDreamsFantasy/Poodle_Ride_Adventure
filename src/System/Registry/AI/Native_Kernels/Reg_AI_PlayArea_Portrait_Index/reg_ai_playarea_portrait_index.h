/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AI_PLAYAREA_H
#define PRA_REG_AI_PLAYAREA_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_AIP_PHN (600.0)
#define PRA_REG_AIP_MOD (3.0)
#define PRA_REG_AIP_HUD (1.0)

typedef struct PraRegAiPaMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegAiPaMetrics;

PraRegAiPaMetrics pra_reg_ai_pa_evaluate(double alpha, double beta, double gamma);
double pra_reg_ai_pa_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ai_pa_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AI_PLAYAREA_H */
